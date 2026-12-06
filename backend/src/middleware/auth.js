import 'dotenv/config'
import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

let devEphemeralSecret = null

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 16) {
    return process.env.JWT_SECRET
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET es obligatorio en producción (mínimo 16 caracteres).')
  }
  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex')
  }
  return devEphemeralSecret
}

export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, rol: user.rol, nombre: user.nombre },
    getJwtSecret(),
    { expiresIn: '12h' }
  )
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) {
    return res.status(401).json({ error: 'Token de autenticación requerido.' })
  }
  try {
    req.user = jwt.verify(token, getJwtSecret())
    return next()
  } catch {
    return res.status(401).json({ error: 'Sesión inválida o expirada.' })
  }
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) {
    try {
      req.user = jwt.verify(token, getJwtSecret())
    } catch {
      req.user = null
    }
  }
  next()
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'No cuentas con permisos para esta operación.' })
    }
    return next()
  }
}
