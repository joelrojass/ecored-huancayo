import { Router } from 'express'
import { z } from 'zod'
import { query } from '../config/db.js'
import { requireAuth } from '../middleware/auth.js'
import { enviarCorreoReporte } from '../services/mailer.js'

const router = Router()

const createReportSchema = z.object({
  puntoId: z.number().int().positive(),
  motivo: z.string().trim().min(3).max(160),
  detalle: z.string().trim().max(500).optional().default('Sin observaciones adicionales')
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const parsed = createReportSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({ error: 'Datos del reporte inválidos.', detalles: z.flattenError(parsed.error) })
    }

    const { puntoId, motivo, detalle } = parsed.data
    const puntoRes = await query("SELECT id, nombre FROM puntos_acopio WHERE id = $1 AND estado <> 'off'", [puntoId])
    if (puntoRes.rowCount === 0) {
      return res.status(404).json({ error: 'Punto de acopio no encontrado o inactivo.' })
    }

    const dupRes = await query(
      "SELECT id FROM reportes WHERE punto_id = $1 AND usuario_id = $2 AND estado = 'pendiente'",
      [puntoId, req.user.id]
    )
    if (dupRes.rowCount > 0) {
      return res.status(409).json({ error: 'Ya tienes un reporte pendiente de revisión para este punto.' })
    }

    const reportadoPor = req.user.nombre || 'Ciudadano registrado'
    const { rows } = await query(
      `INSERT INTO reportes (usuario_id, punto_id, motivo, detalle, reportado_por, estado)
       VALUES ($1, $2, $3, $4, $5, 'pendiente')
       RETURNING id, punto_id AS "puntoId", motivo, detalle, TO_CHAR(fecha, 'DD/MM/YYYY') AS fecha, reportado_por AS "reportadoPor"`,
      [req.user.id, puntoId, motivo, detalle, reportadoPor]
    )

    // Reflejar inmediatamente el estado reportado en la ficha pública (FCE-B02)
    await query("UPDATE puntos_acopio SET estado = 'rep' WHERE id = $1 AND estado <> 'off'", [puntoId])

    void enviarCorreoReporte({
      nombre: reportadoPor,
      email: req.user.email,
      puntoId,
      puntoNombre: puntoRes.rows[0].nombre,
      motivo,
      fecha: rows[0].fecha
    }).catch((err) => {
      console.warn('[reports] No se pudo enviar correo de reporte:', err.message)
    })

    return res.status(201).json(rows[0])
  } catch (err) {
    return next(err)
  }
})

export default router
