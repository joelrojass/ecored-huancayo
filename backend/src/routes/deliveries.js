import { Router } from 'express'
import { z } from 'zod'
import { query } from '../config/db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { enviarCorreoEntrega } from '../services/mailer.js'

const router = Router()

const createDeliverySchema = z.object({
  puntoId: z.number().int().positive(),
  materialId: z.enum(['pet', 'papel', 'vidrio', 'metal', 'raee']),
  kg: z.number().positive().max(1000),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
})

router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
        e.id, e.material_id AS material, m.nombre AS "materialNombre",
        e.kg::float AS kg, e.co2_evitado_kg::float AS "co2EvitadoKg",
        e.punto_id AS "puntoId", p.nombre AS "puntoNombre",
        TO_CHAR(e.fecha, 'DD/MM/YYYY') AS fecha, e.estado
       FROM entregas e
       JOIN materiales m ON m.id = e.material_id
       JOIN puntos_acopio p ON p.id = e.punto_id
       WHERE e.usuario_id = $1
       ORDER BY e.fecha DESC, e.id DESC`,
      [req.user.id]
    )
    return res.json(rows)
  } catch (err) {
    return next(err)
  }
})

router.get('/network', requireAuth, requireRole('reciclador', 'admin'), async (req, res, next) => {
  try {
    const parsed = Number.parseInt(req.query.limit, 10)
    const limit = Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 250) : 200

    const [resumenRes, listRes] = await Promise.all([
      query(`
        SELECT
          COUNT(*)::int AS "totalRegistros",
          COUNT(*) FILTER (WHERE estado <> 'cancelada')::int AS "totalEntregas",
          COALESCE(SUM(kg) FILTER (WHERE estado <> 'cancelada'), 0)::float AS "totalKg",
          COALESCE(SUM(co2_evitado_kg) FILTER (WHERE estado <> 'cancelada'), 0)::float AS "totalCo2"
        FROM entregas
      `),
      query(
        `SELECT
          e.id,
          e.material_id AS material,
          m.nombre AS "materialNombre",
          e.kg::float AS kg,
          e.co2_evitado_kg::float AS "co2EvitadoKg",
          e.punto_id AS "puntoId",
          p.nombre AS "puntoNombre",
          p.zona,
          TO_CHAR(e.fecha, 'DD/MM/YYYY') AS fecha,
          e.estado
         FROM entregas e
         JOIN materiales m ON m.id = e.material_id
         JOIN puntos_acopio p ON p.id = e.punto_id
         ORDER BY e.fecha DESC, e.id DESC
         LIMIT $1`,
        [limit]
      )
    ])

    return res.json({
      resumen: resumenRes.rows[0],
      entregas: listRes.rows
    })
  } catch (err) {
    return next(err)
  }
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = createDeliverySchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos de entrega inválidos.', detalles: z.flattenError(parsed.error) })
    }

    const { puntoId, materialId, kg, fecha } = parsed.data

    const puntoRes = await query('SELECT id, nombre, estado FROM puntos_acopio WHERE id = $1', [puntoId])
    if (puntoRes.rowCount === 0) {
      return res.status(404).json({ error: 'Punto de acopio no encontrado.' })
    }
    if (puntoRes.rows[0].estado === 'off') {
      return res.status(400).json({ error: 'El punto seleccionado está temporalmente desactivado.' })
    }

    const aceptaRes = await query(
      'SELECT 1 FROM punto_material WHERE punto_id = $1 AND material_id = $2',
      [puntoId, materialId]
    )
    if (aceptaRes.rowCount === 0) {
      return res.status(400).json({ error: 'El punto seleccionado no recibe ese tipo de material.' })
    }

    const matRes = await query('SELECT nombre, co2_factor::float AS factor FROM materiales WHERE id = $1', [materialId])
    if (matRes.rowCount === 0) {
      return res.status(400).json({ error: 'Material no válido.' })
    }

    const co2Evitado = Number((kg * matRes.rows[0].factor).toFixed(3))
    const { rows } = await query(
      `INSERT INTO entregas (usuario_id, punto_id, material_id, kg, co2_evitado_kg, fecha, estado)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6::date, CURRENT_DATE), 'completada')
       RETURNING id, material_id AS material, kg::float AS kg, co2_evitado_kg::float AS "co2EvitadoKg",
                 punto_id AS "puntoId", TO_CHAR(fecha, 'DD/MM/YYYY') AS fecha, estado`,
      [req.user.id, puntoId, materialId, kg, co2Evitado, fecha || null]
    )

    const entregaCreada = {
      ...rows[0],
      materialNombre: matRes.rows[0].nombre
    }
    void enviarCorreoEntrega({
      nombre: req.user.nombre,
      email: req.user.email,
      puntoId,
      puntoNombre: puntoRes.rows[0].nombre,
      materialNombre: matRes.rows[0].nombre,
      kg: entregaCreada.kg,
      co2EvitadoKg: entregaCreada.co2EvitadoKg,
      fecha: entregaCreada.fecha
    }).catch((err) => {
      console.warn('[deliveries] No se pudo enviar correo de entrega:', err.message)
    })

    return res.status(201).json(entregaCreada)
  } catch (err) {
    return next(err)
  }
})

export default router
