import { Router } from 'express'
import { z } from 'zod'
import { query } from '../config/db.js'
import { optionalAuth } from '../middleware/auth.js'

const router = Router()

const createReportSchema = z.object({
  puntoId: z.number().int().positive(),
  motivo: z.string().trim().min(3).max(160),
  detalle: z.string().trim().max(500).optional().default('Sin observaciones adicionales')
})

router.post('/', optionalAuth, async (req, res, next) => {
  try {
    const parsed = createReportSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos del reporte inválidos.', detalles: parsed.error.flatten() })
    }

    const { puntoId, motivo, detalle } = parsed.data
    const reportadoPor = req.user?.nombre || 'Ciudadano anónimo'

    const { rows } = await query(
      `INSERT INTO reportes (usuario_id, punto_id, motivo, detalle, reportado_por, estado)
       VALUES ($1, $2, $3, $4, $5, 'pendiente')
       RETURNING id, punto_id AS "puntoId", motivo, detalle, TO_CHAR(fecha, 'DD/MM/YYYY') AS fecha, reportado_por AS "reportadoPor"`,
      [req.user?.id || null, puntoId, motivo, detalle, reportadoPor]
    )

    // Reflejar inmediatamente el estado reportado en la ficha pública (FCE-B02)
    await query("UPDATE puntos_acopio SET estado = 'rep' WHERE id = $1 AND estado <> 'off'", [puntoId])

    return res.status(201).json(rows[0])
  } catch (err) {
    return next(err)
  }
})

export default router
