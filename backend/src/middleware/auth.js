import 'dotenv/config'
import crypto from 'node:crypto'
import jwt from 'jsonwebtoken'

let devEphemeralSecret = null

const PLACEHOLDER_SECRET_RE = /(reemplazar|cambiar|dev_secret|example|changeme)/i

function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim()
  if (secret && secret.length >= 16 && !PLACEHOLDER_SECRET_RE.test(secret)) {
    return secret
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET válido es obligatorio en producción (mínimo 16 caracteres, no placeholder).')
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
  let secret
  try {
    secret = getJwtSecret()
  } catch (err) {
    return next(err)
  }
  try {
    req.user = jwt.verify(token, secret)
    return next()
  } catch {
    return res.status(401).json({ error: 'Sesión inválida o expirada.' })
  }
}

export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) {
    let secret
    try {
      secret = getJwtSecret()
    } catch (err) {
      return next(err)
    }
    try {
      req.user = jwt.verify(token, secret)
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
