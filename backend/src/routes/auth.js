import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { query } from '../config/db.js'
import { signToken } from '../middleware/auth.js'
import { enviarCorreoBienvenida } from '../services/mailer.js'

const router = Router()

// Hash sintético precomputado solo para igualar tiempo de respuesta cuando el correo no existe
const DUMMY_BCRYPT_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8l4F2o7Q8A3r4vG0hQ2w1uF8tO4zC2'

const LOGIN_WINDOW_MS = 15 * 60 * 1000
const LOGIN_MAX_ATTEMPTS = 15
const loginAttempts = new Map()

const REGISTER_WINDOW_MS = 60 * 60 * 1000
const REGISTER_MAX_ATTEMPTS = 10
const registerAttempts = new Map()

function pruneAttemptsMap(attemptsMap, now) {
  if (attemptsMap.size <= 1000) return
  for (const [key, entry] of attemptsMap.entries()) {
    if (entry.resetAt <= now) attemptsMap.delete(key)
  }
  while (attemptsMap.size > 1000) {
    const oldestKey = attemptsMap.keys().next().value
    if (oldestKey === undefined) break
    attemptsMap.delete(oldestKey)
  }
}

function recordWindowHit(attemptsMap, key, windowMs, now) {
  const current = attemptsMap.get(key)
  const count = current && current.resetAt > now ? current.count + 1 : 1
  const resetAt = current && current.resetAt > now ? current.resetAt : now + windowMs
  attemptsMap.set(key, { count, resetAt })
  pruneAttemptsMap(attemptsMap, now)
}

const registerSchema = z.object({
  nombre: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  zona: z.string().trim().min(2).max(60).default('El Tambo'),
  consentimientoDatos: z.literal(true, {
    error: 'Debe aceptar el tratamiento de datos personales (Ley N.° 29733).'
  })
})

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
})

router.post('/register', async (req, res, next) => {
  try {
    const ipKey = req.ip || 'unknown'
    const now = Date.now()
    const regEntry = registerAttempts.get(ipKey)
    if (regEntry) {
      if (regEntry.resetAt <= now) {
        registerAttempts.delete(ipKey)
      } else if (regEntry.count >= REGISTER_MAX_ATTEMPTS) {
        return res.status(429).json({ error: 'Límite temporal de registros alcanzado. Intenta nuevamente en una hora.' })
      }
    }
    recordWindowHit(registerAttempts, ipKey, REGISTER_WINDOW_MS, now)

    const parsed = registerSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos de registro inválidos.', detalles: z.flattenError(parsed.error) })
    }

    const { nombre, email, password, zona } = parsed.data
    const existe = await query('SELECT id FROM usuarios WHERE email = $1', [email.toLowerCase()])
    if (existe.rowCount > 0) {
      return res.status(409).json({ error: 'El correo ya se encuentra registrado.' })
    }

    const hash = await bcrypt.hash(password, 10)
    // El registro público siempre asigna el rol mínimo 'ciudadano' (evita auto-escalamiento)
    const { rows } = await query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol, zona, consentimiento_datos, fecha_consentimiento)
       VALUES ($1, $2, $3, 'ciudadano', $4, TRUE, NOW())
       RETURNING id, nombre, email, rol, zona`,
      [nombre, email.toLowerCase(), hash, zona]
    )

    const user = rows[0]
    const token = signToken(user)
    void enviarCorreoBienvenida(user).catch((err) => {
      console.warn('[auth] No se pudo enviar correo de bienvenida:', err.message)
    })
    return res.status(201).json({ usuario: user, token })
  } catch (err) {
    return next(err)
  }
})

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Correo o contraseña con formato inválido.' })
    }

    const { email, password } = parsed.data
    const normalizedEmail = email.toLowerCase()
    const clientKey = `${req.ip || 'unknown'}:${normalizedEmail}`
    const now = Date.now()
    const existing = loginAttempts.get(clientKey)
    if (existing) {
      if (existing.resetAt <= now) {
        loginAttempts.delete(clientKey)
      } else if (existing.count >= LOGIN_MAX_ATTEMPTS) {
        return res.status(429).json({ error: 'Demasiados intentos fallidos. Intenta nuevamente en 15 minutos.' })
      }
    }

    const { rows } = await query(
      'SELECT id, nombre, email, password_hash, rol, zona FROM usuarios WHERE email = $1',
      [normalizedEmail]
    )

    const user = rows[0]
    const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_BCRYPT_HASH)
    if (!user || !ok) {
      recordWindowHit(loginAttempts, clientKey, LOGIN_WINDOW_MS, now)
      return res.status(401).json({ error: 'Credenciales incorrectas.' })
    }

    loginAttempts.delete(clientKey)
    const payload = { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol, zona: user.zona }
    return res.json({ usuario: payload, token: signToken(payload) })
  } catch (err) {
    return next(err)
  }
})

export default router
