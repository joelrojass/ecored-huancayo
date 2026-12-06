import { Router } from 'express'
import { query } from '../config/db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth, requireRole('admin'))

router.get('/reports', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
        r.id, r.punto_id AS "puntoId", p.nombre AS punto, r.motivo, r.detalle,
        TO_CHAR(r.fecha, 'DD/MM/YYYY') AS fecha, r.reportado_por AS "reportadoPor", r.estado
       FROM reportes r
       JOIN puntos_acopio p ON p.id = r.punto_id
       WHERE r.estado = 'pendiente'
       ORDER BY r.fecha DESC, r.id DESC`
    )
    return res.json(rows)
  } catch (err) {
    return next(err)
  }
})

router.patch('/reports/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Identificador inválido.' })
    }
    const { rowCount, rows } = await query(
      `UPDATE reportes
       SET estado = 'atendido', atendido_en = NOW()
       WHERE id = $1
       RETURNING id, punto_id AS "puntoId", estado, atendido_en AS "atendidoEn"`,
      [id]
    )
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Reporte no encontrado.' })
    }

    const { puntoId } = rows[0]
    const pendRes = await query(
      "SELECT COUNT(*)::int AS pendientes FROM reportes WHERE punto_id = $1 AND estado = 'pendiente'",
      [puntoId]
    )
    let puntoEstado = null
    if (pendRes.rows[0].pendientes === 0) {
      const restored = await query(
        `UPDATE puntos_acopio
         SET estado = CASE
           WHEN fecha_ultima_verificacion IS NOT NULL AND (CURRENT_DATE - fecha_ultima_verificacion) <= 30
           THEN 'ver' ELSE 'pen'
         END
         WHERE id = $1 AND estado = 'rep'
         RETURNING estado`,
        [puntoId]
      )
      puntoEstado = restored.rows[0]?.estado || null
    }
    return res.json({ ...rows[0], puntoEstado })
  } catch (err) {
    return next(err)
  }
})

router.get('/metrics', async (_req, res, next) => {
  try {
    const [puntosRes, reportesRes, entregasRes, materialesRes] = await Promise.all([
      query(`
        SELECT
          COUNT(*) FILTER (WHERE estado <> 'off')::int AS activos,
          COUNT(*) FILTER (
            WHERE estado = 'ver'
              AND fecha_ultima_verificacion IS NOT NULL
              AND (CURRENT_DATE - fecha_ultima_verificacion) <= 30
          )::int AS verificados_vigentes,
          COUNT(*) FILTER (WHERE estado = 'pen')::int AS pendientes
        FROM puntos_acopio
      `),
      query("SELECT COUNT(*)::int AS abiertos FROM reportes WHERE estado = 'pendiente'"),
      query("SELECT COUNT(*)::int AS total_entregas, COALESCE(SUM(kg), 0)::float AS total_kg, COALESCE(SUM(co2_evitado_kg), 0)::float AS total_co2 FROM entregas WHERE estado <> 'cancelada'"),
      query(`
        SELECT pm.material_id AS material, COUNT(DISTINCT pm.punto_id)::int AS puntos
        FROM punto_material pm
        JOIN puntos_acopio p ON p.id = pm.punto_id
        WHERE p.estado <> 'off'
        GROUP BY pm.material_id
      `)
    ])

    return res.json({
      puntos: puntosRes.rows[0],
      reportes: reportesRes.rows[0],
      entregas: entregasRes.rows[0],
      coberturaMateriales: materialesRes.rows
    })
  } catch (err) {
    return next(err)
  }
})

export default router
