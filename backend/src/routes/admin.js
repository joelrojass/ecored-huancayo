import { Router } from 'express'
import { z } from 'zod'
import { query } from '../config/db.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

const updateRoleSchema = z.object({
  rol: z.enum(['ciudadano', 'reciclador'])
})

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
      query(`
        SELECT
          COUNT(*)::int AS total_registros,
          COUNT(*) FILTER (WHERE estado <> 'cancelada')::int AS total_entregas,
          COALESCE(SUM(kg) FILTER (WHERE estado <> 'cancelada'), 0)::float AS total_kg,
          COALESCE(SUM(co2_evitado_kg) FILTER (WHERE estado <> 'cancelada'), 0)::float AS total_co2
        FROM entregas
      `),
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

router.get('/deliveries', async (req, res, next) => {
  try {
    const parsed = Number.parseInt(req.query.limit, 10)
    const limit = Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 250) : 200
    const { rows } = await query(
      `SELECT
        e.id,
        e.material_id AS material,
        m.nombre AS "materialNombre",
        e.kg::float AS kg,
        e.co2_evitado_kg::float AS "co2EvitadoKg",
        e.punto_id AS "puntoId",
        p.nombre AS "puntoNombre",
        p.zona,
        COALESCE(u.nombre, 'Ciudadano registrado') AS "usuarioNombre",
        COALESCE(u.rol, 'ciudadano') AS "usuarioRol",
        TO_CHAR(e.fecha, 'DD/MM/YYYY') AS fecha,
        e.estado
       FROM entregas e
       JOIN materiales m ON m.id = e.material_id
       JOIN puntos_acopio p ON p.id = e.punto_id
       LEFT JOIN usuarios u ON u.id = e.usuario_id
       ORDER BY e.fecha DESC, e.id DESC
       LIMIT $1`,
      [limit]
    )
    return res.json(rows)
  } catch (err) {
    return next(err)
  }
})

router.get('/users', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT
        u.id,
        u.nombre,
        u.email,
        u.rol,
        u.zona,
        TO_CHAR(u.creado_en, 'DD/MM/YYYY') AS "creadoEn",
        (u.password_hash = '!locked-synthetic-pilot-account') AS "esPiloto"
       FROM usuarios u
       ORDER BY (u.password_hash = '!locked-synthetic-pilot-account') ASC, u.id DESC`
    )
    return res.json(rows)
  } catch (err) {
    return next(err)
  }
})

router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const id = Number(req.params.id)
    const parsed = updateRoleSchema.safeParse(req.body)
    if (!Number.isInteger(id) || id <= 0 || !parsed.success) {
      return res.status(400).json({
        error: 'Parámetros inválidos para actualizar el rol.',
        detalles: parsed.error ? z.flattenError(parsed.error) : undefined
      })
    }

    if (id === req.user.id) {
      return res.status(400).json({ error: 'No puedes modificar tu propio rol desde esta vista.' })
    }

    const targetRes = await query(
      'SELECT id, rol, password_hash FROM usuarios WHERE id = $1',
      [id]
    )
    if (targetRes.rowCount === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado.' })
    }

    const target = targetRes.rows[0]
    if (target.rol === 'admin') {
      return res.status(403).json({ error: 'No se puede modificar el rol de una cuenta administradora desde esta vista.' })
    }
    if (target.password_hash === '!locked-synthetic-pilot-account') {
      return res.status(400).json({ error: 'Las cuentas sintéticas del piloto BI son de solo lectura.' })
    }

    const { rows } = await query(
      `UPDATE usuarios
       SET rol = $1
       WHERE id = $2
       RETURNING id, nombre, email, rol, zona`,
      [parsed.data.rol, id]
    )
    return res.json(rows[0])
  } catch (err) {
    return next(err)
  }
})

router.get('/bi', async (_req, res, next) => {
  try {
    const [
      puntosRes,
      usuariosRes,
      entregasRes,
      reportesRes,
      resenasRes,
      susRes,
      porMaterialRes,
      porDistritoMaterialRes,
      porDistritoRes,
      porPuntoRes,
      evolucionRes,
      porEstadoRes,
      usuariosRolRes
    ] = await Promise.all([
      query(`
        SELECT
          COUNT(*) FILTER (WHERE estado <> 'off')::int AS "puntosTotal",
          COUNT(*) FILTER (WHERE estado = 'ver')::int AS "puntosVerificados",
          COUNT(*) FILTER (WHERE estado = 'pen')::int AS "puntosPendientes"
        FROM puntos_acopio
      `),
      query(`
        SELECT
          COUNT(*)::int AS "usuariosTotal",
          COUNT(*) FILTER (WHERE rol = 'ciudadano')::int AS ciudadanos,
          COUNT(*) FILTER (WHERE rol = 'reciclador')::int AS recicladores,
          COUNT(*) FILTER (WHERE rol = 'admin')::int AS admins
        FROM usuarios
      `),
      query(`
        SELECT
          COUNT(*)::int AS "entregasTotal",
          COUNT(*) FILTER (WHERE estado <> 'cancelada')::int AS "entregasEfectivas",
          COUNT(*) FILTER (WHERE estado = 'completada')::int AS "entregasCompletadas",
          COUNT(*) FILTER (WHERE estado = 'coordinada')::int AS "entregasCoordinadas",
          COUNT(*) FILTER (WHERE estado = 'cancelada')::int AS "entregasCanceladas",
          COUNT(DISTINCT CASE WHEN estado <> 'cancelada' THEN usuario_id END)::int AS "usuariosActivos",
          COALESCE(ROUND(SUM(kg) FILTER (WHERE estado <> 'cancelada')::numeric, 2), 0)::float AS "kgEfectivos",
          COALESCE(ROUND(SUM(kg) FILTER (WHERE estado = 'completada')::numeric, 2), 0)::float AS "kgCompletados",
          COALESCE(ROUND(SUM(co2_evitado_kg) FILTER (WHERE estado <> 'cancelada')::numeric, 2), 0)::float AS "co2Efectivo"
        FROM entregas
      `),
      query(`
        SELECT
          COUNT(*)::int AS "reportesTotal",
          COUNT(*) FILTER (WHERE estado = 'atendido')::int AS "reportesAtendidos",
          COALESCE(
            ROUND(100.0 * AVG(CASE WHEN estado = 'atendido' THEN 1.0 ELSE 0.0 END), 2),
            0
          )::float AS "pctReportesAtendidos"
        FROM reportes
      `),
      query(`
        SELECT
          COUNT(*)::int AS "resenasTotal",
          COALESCE(ROUND(AVG(rating)::numeric, 2), 0)::float AS "ratingPromedio"
        FROM resenas
      `),
      query(`
        SELECT
          COUNT(*)::int AS "encuestasSus",
          COALESCE(ROUND(AVG(puntaje_sus)::numeric, 2), 0)::float AS "susPromedio"
        FROM encuestas_sus
      `),
      query(`
        SELECT
          m.id AS "materialId",
          m.nombre,
          m.co2_factor::float AS "co2Factor",
          COUNT(e.id) FILTER (WHERE e.estado <> 'cancelada')::int AS entregas,
          COALESCE(ROUND(SUM(e.kg) FILTER (WHERE e.estado <> 'cancelada')::numeric, 2), 0)::float AS kg,
          COALESCE(ROUND(SUM(e.co2_evitado_kg) FILTER (WHERE e.estado <> 'cancelada')::numeric, 2), 0)::float AS co2
        FROM materiales m
        LEFT JOIN entregas e ON e.material_id = m.id
        GROUP BY m.id, m.nombre, m.co2_factor
        ORDER BY kg DESC, m.id ASC
      `),
      query(`
        SELECT
          p.zona,
          m.id AS "materialId",
          m.nombre,
          COUNT(e.id)::int AS entregas,
          COALESCE(ROUND(SUM(e.kg)::numeric, 2), 0)::float AS kg,
          COALESCE(ROUND(SUM(e.co2_evitado_kg)::numeric, 2), 0)::float AS co2
        FROM entregas e
        JOIN puntos_acopio p ON p.id = e.punto_id
        JOIN materiales m ON m.id = e.material_id
        WHERE e.estado <> 'cancelada'
        GROUP BY p.zona, m.id, m.nombre
        ORDER BY p.zona ASC, kg DESC
      `),
      query(`
        WITH zonas AS (
          SELECT DISTINCT zona FROM puntos_acopio WHERE estado <> 'off'
          UNION
          SELECT DISTINCT distrito AS zona FROM encuestas_sus
        ),
        pts_d AS (
          SELECT
            zona,
            COUNT(*) FILTER (WHERE estado <> 'off')::int AS puntos,
            COUNT(*) FILTER (WHERE estado = 'ver')::int AS verificados
          FROM puntos_acopio
          GROUP BY zona
        ),
        ent_d AS (
          SELECT
            p.zona,
            COUNT(*) FILTER (WHERE e.estado <> 'cancelada')::int AS entregas,
            COALESCE(ROUND(SUM(e.kg) FILTER (WHERE e.estado <> 'cancelada')::numeric, 2), 0)::float AS kg,
            COALESCE(ROUND(SUM(e.co2_evitado_kg) FILTER (WHERE e.estado <> 'cancelada')::numeric, 2), 0)::float AS co2
          FROM entregas e
          JOIN puntos_acopio p ON p.id = e.punto_id
          GROUP BY p.zona
        ),
        sus_d AS (
          SELECT
            distrito AS zona,
            COUNT(*)::int AS "encuestasSus",
            COALESCE(ROUND(AVG(puntaje_sus)::numeric, 2), 0)::float AS "susPromedio"
          FROM encuestas_sus
          GROUP BY distrito
        )
        SELECT
          z.zona,
          COALESCE(pt.puntos, 0)::int AS puntos,
          COALESCE(pt.verificados, 0)::int AS verificados,
          COALESCE(ed.entregas, 0)::int AS entregas,
          COALESCE(ed.kg, 0)::float AS kg,
          COALESCE(ed.co2, 0)::float AS co2,
          COALESCE(sd."encuestasSus", 0)::int AS "encuestasSus",
          sd."susPromedio"
        FROM zonas z
        LEFT JOIN pts_d pt ON pt.zona = z.zona
        LEFT JOIN ent_d ed ON ed.zona = z.zona
        LEFT JOIN sus_d sd ON sd.zona = z.zona
        ORDER BY kg DESC, z.zona ASC
      `),
      query(`
        WITH ent_p AS (
          SELECT
            punto_id,
            COUNT(*) FILTER (WHERE estado <> 'cancelada')::int AS "entregasEfectivas",
            COUNT(*) FILTER (WHERE estado = 'completada')::int AS "entregasCompletadas",
            COALESCE(ROUND(SUM(kg) FILTER (WHERE estado <> 'cancelada')::numeric, 2), 0)::float AS kg,
            COALESCE(ROUND(SUM(co2_evitado_kg) FILTER (WHERE estado <> 'cancelada')::numeric, 2), 0)::float AS co2
          FROM entregas
          GROUP BY punto_id
        ),
        res_p AS (
          SELECT
            punto_id,
            COUNT(*)::int AS resenas,
            ROUND(AVG(rating)::numeric, 2)::float AS "ratingPromedio"
          FROM resenas
          GROUP BY punto_id
        ),
        rep_p AS (
          SELECT
            punto_id,
            COUNT(*)::int AS reportes,
            COUNT(*) FILTER (WHERE estado = 'atendido')::int AS "reportesAtendidos"
          FROM reportes
          GROUP BY punto_id
        )
        SELECT
          p.id AS "puntoId",
          p.nombre,
          p.zona,
          p.estado,
          COALESCE(ep."entregasEfectivas", 0)::int AS "entregasEfectivas",
          COALESCE(ep."entregasCompletadas", 0)::int AS "entregasCompletadas",
          COALESCE(ep.kg, 0)::float AS kg,
          COALESCE(ep.co2, 0)::float AS co2,
          COALESCE(rp.resenas, 0)::int AS resenas,
          rp."ratingPromedio",
          COALESCE(rpp.reportes, 0)::int AS reportes,
          COALESCE(rpp."reportesAtendidos", 0)::int AS "reportesAtendidos"
        FROM puntos_acopio p
        LEFT JOIN ent_p ep ON ep.punto_id = p.id
        LEFT JOIN res_p rp ON rp.punto_id = p.id
        LEFT JOIN rep_p rpp ON rpp.punto_id = p.id
        WHERE p.estado <> 'off'
        ORDER BY kg DESC, p.id ASC
      `),
      query(`
        SELECT
          TO_CHAR(e.fecha, 'YYYY-MM-DD') AS "fechaIso",
          TO_CHAR(e.fecha, 'DD/MM/YYYY') AS fecha,
          COUNT(*) FILTER (WHERE e.estado <> 'cancelada')::int AS entregas,
          COUNT(*) FILTER (WHERE e.estado = 'completada')::int AS completadas,
          COALESCE(ROUND(SUM(e.kg) FILTER (WHERE e.estado <> 'cancelada')::numeric, 2), 0)::float AS kg,
          COALESCE(ROUND(SUM(e.co2_evitado_kg) FILTER (WHERE e.estado <> 'cancelada')::numeric, 2), 0)::float AS co2
        FROM entregas e
        WHERE e.estado <> 'cancelada'
        GROUP BY e.fecha
        ORDER BY e.fecha ASC
      `),
      query(`
        SELECT
          estado,
          COUNT(*)::int AS entregas,
          COALESCE(ROUND(SUM(kg)::numeric, 2), 0)::float AS kg,
          COALESCE(ROUND(SUM(co2_evitado_kg)::numeric, 2), 0)::float AS co2
        FROM entregas
        GROUP BY estado
        ORDER BY entregas DESC
      `),
      query(`
        SELECT rol, COUNT(*)::int AS total
        FROM usuarios
        GROUP BY rol
        ORDER BY total DESC
      `)
    ])

    return res.json({
      resumen: {
        ...puntosRes.rows[0],
        ...usuariosRes.rows[0],
        ...entregasRes.rows[0],
        ...reportesRes.rows[0],
        ...resenasRes.rows[0],
        ...susRes.rows[0]
      },
      porMaterial: porMaterialRes.rows,
      porDistritoMaterial: porDistritoMaterialRes.rows,
      porDistrito: porDistritoRes.rows,
      porPunto: porPuntoRes.rows,
      evolucionDiaria: evolucionRes.rows,
      porEstado: porEstadoRes.rows,
      usuariosPorRol: usuariosRolRes.rows
    })
  } catch (err) {
    return next(err)
  }
})

export default router
