import { Router } from 'express'
import { z } from 'zod'
import { query } from '../config/db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

const PROPOSAL_WINDOW_MS = 60 * 60 * 1000
const PROPOSAL_MAX_ATTEMPTS = 10
const proposalAttempts = new Map()

function pruneProposalAttempts(now) {
  if (proposalAttempts.size <= 1000) return
  for (const [key, entry] of proposalAttempts.entries()) {
    if (entry.resetAt <= now) proposalAttempts.delete(key)
  }
  while (proposalAttempts.size > 1000) {
    const oldestKey = proposalAttempts.keys().next().value
    if (oldestKey === undefined) break
    proposalAttempts.delete(oldestKey)
  }
}

const createPointSchema = z.object({
  nombre: z.string().trim().min(3).max(180),
  tipo: z.string().trim().min(2).max(100).default('Punto Propuesto por Ciudadanía'),
  zona: z.string().trim().min(2).max(60).default('El Tambo'),
  direccion: z.string().trim().min(4).max(200),
  referencia: z.string().trim().max(220).optional().default(''),
  horario: z.string().trim().min(3).max(180).default('Por confirmar con el responsable'),
  telefono: z.string().trim().max(80).optional().default('Consultar canal institucional'),
  responsable: z.string().trim().max(160).optional().default('Propuesta ciudadana'),
  descripcion: z.string().trim().max(600).optional().default(''),
  lat: z.number().min(-12.5).max(-11.5),
  lng: z.number().min(-75.6).max(-74.8),
  materiales: z.array(z.enum(['pet', 'papel', 'vidrio', 'metal', 'raee'])).min(1)
})

const statusSchema = z.object({
  estado: z.enum(['ver', 'pen', 'rep', 'off'])
})

const updatePointSchema = z.object({
  horario: z.string().trim().min(3).max(180).optional(),
  telefono: z.string().trim().min(3).max(80).optional(),
  descripcion: z.string().trim().max(600).optional(),
  referencia: z.string().trim().max(220).optional(),
  materiales: z.array(z.enum(['pet', 'papel', 'vidrio', 'metal', 'raee'])).min(1).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: 'Debe enviar al menos un campo para actualizar.'
})

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comentario: z.string().trim().min(3).max(500)
})

// Listado de puntos con filtro por material, zona, texto y degradación automática >30 días (FCE-B02)
router.get('/', async (req, res, next) => {
  try {
    const { materialId, zona, q, incluirInactivos } = req.query
    const params = []
    const where = []

    if (incluirInactivos !== 'true') {
      where.push("p.estado <> 'off'")
    }
    if (zona && zona !== 'Todas las zonas') {
      params.push(zona)
      where.push(`p.zona = $${params.length}`)
    }
    if (materialId) {
      params.push(materialId)
      where.push(`EXISTS (SELECT 1 FROM punto_material pm2 WHERE pm2.punto_id = p.id AND pm2.material_id = $${params.length})`)
    }
    if (q) {
      params.push(`%${String(q).trim().toLowerCase()}%`)
      where.push(`(LOWER(p.nombre) LIKE $${params.length} OR LOWER(p.direccion) LIKE $${params.length} OR LOWER(p.zona) LIKE $${params.length})`)
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const sql = `
      SELECT
        p.id, p.nombre, p.tipo, p.zona, p.direccion, p.referencia,
        p.horario, p.telefono, p.responsable, p.fuente_publica AS "fuentePublica",
        p.descripcion, p.lat, p.lng,
        CASE
          WHEN p.estado = 'ver' AND p.fecha_ultima_verificacion IS NOT NULL AND (CURRENT_DATE - p.fecha_ultima_verificacion) > 30
            THEN 'pen'
          ELSE p.estado
        END AS estado,
        COALESCE(TO_CHAR(p.fecha_ultima_verificacion, 'DD/MM/YYYY'), 'Pendiente de inspección') AS verificado,
        COALESCE(ARRAY_AGG(pm.material_id) FILTER (WHERE pm.material_id IS NOT NULL), '{}') AS materiales
      FROM puntos_acopio p
      LEFT JOIN punto_material pm ON pm.punto_id = p.id
      ${whereSql}
      GROUP BY p.id
      ORDER BY p.id ASC
    `
    const { rows } = await query(sql, params)
    return res.json(rows)
  } catch (err) {
    return next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador de punto inválido.' })
    }

    const { rows } = await query(
      `SELECT
        p.id, p.nombre, p.tipo, p.zona, p.direccion, p.referencia,
        p.horario, p.telefono, p.responsable, p.fuente_publica AS "fuentePublica",
        p.descripcion, p.lat, p.lng,
        CASE
          WHEN p.estado = 'ver' AND p.fecha_ultima_verificacion IS NOT NULL AND (CURRENT_DATE - p.fecha_ultima_verificacion) > 30
            THEN 'pen'
          ELSE p.estado
        END AS estado,
        COALESCE(TO_CHAR(p.fecha_ultima_verificacion, 'DD/MM/YYYY'), 'Pendiente de inspección') AS verificado,
        COALESCE(ARRAY_AGG(pm.material_id) FILTER (WHERE pm.material_id IS NOT NULL), '{}') AS materiales
      FROM puntos_acopio p
      LEFT JOIN punto_material pm ON pm.punto_id = p.id
      WHERE p.id = $1
      GROUP BY p.id`,
      [id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Punto de acopio no encontrado.' })
    }

    const resenas = await query(
      `SELECT id, autor_visible AS usuario, rating, comentario, TO_CHAR(fecha, 'DD/MM/YYYY') AS fecha
       FROM resenas
       WHERE punto_id = $1 AND moderado = TRUE
       ORDER BY fecha DESC, id DESC`,
      [id]
    )

    return res.json({ ...rows[0], resenas: resenas.rows })
  } catch (err) {
    return next(err)
  }
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const userKey = String(req.user.id)
    const now = Date.now()
    const current = proposalAttempts.get(userKey)
    if (current) {
      if (current.resetAt <= now) {
        proposalAttempts.delete(userKey)
      } else if (current.count >= PROPOSAL_MAX_ATTEMPTS) {
        return res.status(429).json({ error: 'Has alcanzado el límite temporal de propuestas de puntos. Intenta nuevamente más tarde.' })
      }
    }

    const parsed = createPointSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos de propuesta inválidos.', detalles: z.flattenError(parsed.error) })
    }
    const d = parsed.data
    const { rows } = await query(
      `INSERT INTO puntos_acopio
        (nombre, tipo, zona, direccion, referencia, horario, telefono, responsable, fuente_publica, descripcion, estado, lat, lng, responsable_usuario_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Propuesta ciudadana', $9, 'pen', $10, $11, $12)
       RETURNING id`,
      [
        d.nombre, d.tipo, d.zona, d.direccion, d.referencia,
        d.horario, d.telefono, d.responsable, d.descripcion,
        d.lat, d.lng, req.user.id
      ]
    )
    const count = current && current.resetAt > now ? current.count + 1 : 1
    const resetAt = current && current.resetAt > now ? current.resetAt : now + PROPOSAL_WINDOW_MS
    proposalAttempts.set(userKey, { count, resetAt })
    pruneProposalAttempts(now)
    const puntoId = rows[0].id

    for (const mat of d.materiales) {
      await query(
        'INSERT INTO punto_material (punto_id, material_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [puntoId, mat]
      )
    }

    return res.status(201).json({ id: puntoId, estado: 'pen', mensaje: 'Propuesta registrada para verificación en campo.' })
  } catch (err) {
    return next(err)
  }
})

// US06 / FCE-B05: Reciclador o admin actualiza ficha; si edita reciclador pasa a 'pen' para moderación
router.patch('/:id', requireAuth, requireRole('reciclador', 'admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const parsed = updatePointSchema.safeParse(req.body)
    if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
      return res.status(400).json({ error: 'Datos de actualización inválidos.', detalles: parsed.error ? z.flattenError(parsed.error) : undefined })
    }

    const { horario, telefono, descripcion, referencia, materiales } = parsed.data

    const actual = await query('SELECT id, responsable_usuario_id FROM puntos_acopio WHERE id = $1', [id])
    if (actual.rowCount === 0) {
      return res.status(404).json({ error: 'Punto no encontrado.' })
    }
    if (req.user.rol === 'reciclador' && actual.rows[0].responsable_usuario_id !== req.user.id) {
      return res.status(403).json({ error: 'Solo puedes editar la ficha del punto asignado a tu cuenta.' })
    }

    const sets = []
    const params = []

    if (horario !== undefined) {
      params.push(horario)
      sets.push(`horario = $${params.length}`)
    }
    if (telefono !== undefined) {
      params.push(telefono)
      sets.push(`telefono = $${params.length}`)
    }
    if (descripcion !== undefined) {
      params.push(descripcion)
      sets.push(`descripcion = $${params.length}`)
    }
    if (referencia !== undefined) {
      params.push(referencia)
      sets.push(`referencia = $${params.length}`)
    }
    if (req.user.rol === 'reciclador') {
      sets.push("estado = 'pen'")
    }

    let updatedRow = null
    if (sets.length > 0) {
      params.push(id)
      const { rowCount, rows } = await query(
        `UPDATE puntos_acopio SET ${sets.join(', ')} WHERE id = $${params.length}
         RETURNING id, nombre, horario, telefono, descripcion, referencia, estado`,
        params
      )
      if (rowCount === 0) {
        return res.status(404).json({ error: 'Punto no encontrado.' })
      }
      updatedRow = rows[0]
    } else {
      const { rowCount, rows } = await query(
        'SELECT id, nombre, horario, telefono, descripcion, referencia, estado FROM puntos_acopio WHERE id = $1',
        [id]
      )
      if (rowCount === 0) {
        return res.status(404).json({ error: 'Punto no encontrado.' })
      }
      updatedRow = rows[0]
    }

    if (materiales) {
      await query('DELETE FROM punto_material WHERE punto_id = $1', [id])
      for (const mat of materiales) {
        await query('INSERT INTO punto_material (punto_id, material_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [id, mat])
      }
    }

    return res.json({
      ...updatedRow,
      ...(materiales ? { materiales } : {}),
      moderacionPendiente: req.user.rol === 'reciclador'
    })
  } catch (err) {
    return next(err)
  }
})

router.patch('/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const parsed = statusSchema.safeParse(req.body)
    if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
      return res.status(400).json({ error: 'Parámetros inválidos.' })
    }

    const { estado } = parsed.data
    const { rowCount, rows } = await query(
      `UPDATE puntos_acopio
       SET estado = $1::varchar,
           fecha_ultima_verificacion = CASE WHEN $1::varchar = 'ver' THEN CURRENT_DATE ELSE fecha_ultima_verificacion END
       WHERE id = $2
       RETURNING id, estado, TO_CHAR(fecha_ultima_verificacion, 'DD/MM/YYYY') AS verificado`,
      [estado, id]
    )

    if (rowCount === 0) {
      return res.status(404).json({ error: 'Punto no encontrado.' })
    }
    if (estado === 'ver') {
      await query("UPDATE reportes SET estado = 'atendido', atendido_en = NOW() WHERE punto_id = $1 AND estado = 'pendiente'", [id])
    }
    return res.json(rows[0])
  } catch (err) {
    return next(err)
  }
})

function anonimizarAutor(nombreCompleto) {
  const partes = String(nombreCompleto || 'Ciudadano').trim().split(/\s+/).filter(Boolean)
  if (partes.length <= 1) return partes[0] || 'Ciudadano'
  return `${partes[0]} ${partes[1].charAt(0).toUpperCase()}.`
}

router.post('/:id/reviews', requireAuth, async (req, res, next) => {
  try {
    const puntoId = Number(req.params.id)
    const parsed = reviewSchema.safeParse(req.body)
    if (!Number.isInteger(puntoId) || puntoId <= 0 || !parsed.success) {
      return res.status(400).json({ error: 'Valoración inválida.' })
    }

    const existePunto = await query("SELECT id FROM puntos_acopio WHERE id = $1 AND estado <> 'off'", [puntoId])
    if (existePunto.rowCount === 0) {
      return res.status(404).json({ error: 'Punto de acopio no encontrado.' })
    }

    const yaReseno = await query(
      'SELECT id FROM resenas WHERE usuario_id = $1 AND punto_id = $2 AND fecha = CURRENT_DATE LIMIT 1',
      [req.user.id, puntoId]
    )
    if (yaReseno.rowCount > 0) {
      return res.status(429).json({ error: 'Ya publicaste una valoración para este punto hoy.' })
    }

    const { rating, comentario } = parsed.data
    const autorVisible = anonimizarAutor(req.user.nombre)
    const { rows } = await query(
      `INSERT INTO resenas (usuario_id, punto_id, autor_visible, rating, comentario)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, autor_visible AS usuario, rating, comentario, TO_CHAR(fecha, 'DD/MM/YYYY') AS fecha`,
      [req.user.id, puntoId, autorVisible, rating, comentario]
    )
    return res.status(201).json(rows[0])
  } catch (err) {
    return next(err)
  }
})

export default router
