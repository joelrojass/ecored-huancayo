import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { query } from '../config/db.js'
import { signToken } from '../middleware/auth.js'

const router = Router()

// Hash sintético precomputado solo para igualar tiempo de respuesta cuando el correo no existe
const DUMMY_BCRYPT_HASH = '$2a$10$CwTycUXWue0Thq9StjUM0uJ8l4F2o7Q8A3r4vG0hQ2w1uF8tO4zC2'

const registerSchema = z.object({
  nombre: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(8).max(128),
  zona: z.string().trim().min(2).max(60).default('El Tambo'),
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

    const user = rows[0]
    const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_BCRYPT_HASH)
    if (!user || !ok) {
      return res.status(401).json({ error: 'Credenciales incorrectas.' })
    }

    const payload = { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol, zona: user.zona }
    return res.json({ usuario: payload, token: signToken(payload) })
  } catch (err) {
    return next(err)
  }
})

export default router
