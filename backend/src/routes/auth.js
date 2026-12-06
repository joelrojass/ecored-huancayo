import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { query } from '../config/db.js'
import { signToken } from '../middleware/auth.js'

const router = Router()

const registerSchema = z.object({
  nombre: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  zona: z.string().trim().min(2).max(60).default('El Tambo'),
  rol: z.enum(['ciudadano', 'reciclador']).default('ciudadano'),
  consentimientoDatos: z.literal(true, {
    errorMap: () => ({ message: 'Debe aceptar el tratamiento de datos personales (Ley N.° 29733).' })
  })
})

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1)
})

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos de registro inválidos.', detalles: parsed.error.flatten() })
    }

    const { nombre, email, password, zona, rol } = parsed.data
    const existe = await query('SELECT id FROM usuarios WHERE email = $1', [email.toLowerCase()])
    if (existe.rowCount > 0) {
      return res.status(409).json({ error: 'El correo ya se encuentra registrado.' })
    }

    const hash = await bcrypt.hash(password, 10)
    const { rows } = await query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol, zona, consentimiento_datos, fecha_consentimiento)
       VALUES ($1, $2, $3, $4, $5, TRUE, NOW())
       RETURNING id, nombre, email, rol, zona`,
      [nombre, email.toLowerCase(), hash, rol, zona]
    )

    const user = rows[0]
    const token = signToken(user)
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
    const { rows } = await query(
      'SELECT id, nombre, email, password_hash, rol, zona FROM usuarios WHERE email = $1',
      [email.toLowerCase()]
    )

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' })
    }

    const user = rows[0]
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' })
    }

    const payload = { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol, zona: user.zona }
    return res.json({ usuario: payload, token: signToken(payload) })
  } catch (err) {
    return next(err)
  }
})

export default router
