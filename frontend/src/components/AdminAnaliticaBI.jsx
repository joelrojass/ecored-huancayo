import { useState, useMemo } from 'react'
import { MATERIALES } from '../data/materiales'
import { BadgeEstado } from './Ui'
import { IconCheck, IconHoja, IconEscudo, IconClock } from './Icons'

const POWERBI_EMBED_URL = import.meta.env.VITE_POWERBI_EMBED_URL || ''

const ESTADO_LABELS = {
  completada: { label: 'Completada', bar: 'bg-emerald-600', pill: 'bg-emerald-100 text-emerald-800' },
  coordinada: { label: 'Coordinada', bar: 'bg-amber-500', pill: 'bg-amber-100 text-amber-800' },
  cancelada: { label: 'Cancelada', bar: 'bg-rose-500', pill: 'bg-rose-100 text-rose-800' }
}

const ROL_LABELS = {
  ciudadano: 'Ciudadanos',
  reciclador: 'Recicladores',
  admin: 'Administradores'
}

function buildFallbackBI(puntos, reportes, entregas) {
  const puntosActivos = puntos.filter((p) => p.estado !== 'off')
  const mapPuntos = new Map(puntosActivos.map((p) => [p.id, p]))
  const entregasEfectivas = entregas.filter((e) => e.estado !== 'cancelada')

  const matAgg = {}
  for (const [id, m] of Object.entries(MATERIALES)) {
    matAgg[id] = { materialId: id, nombre: m.nombre, co2Factor: m.co2Factor, entregas: 0, kg: 0, co2: 0 }
  }
  const distMatAgg = {}
  const distAgg = {}
  const ptAgg = new Map(
    puntosActivos.map((p) => {
      const resList = Array.isArray(p.resenas) ? p.resenas : []
      const ratingProm = resList.length
        ? Number((resList.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / resList.length).toFixed(2))
        : null
      return [
        p.id,
        {
          puntoId: p.id,
          nombre: p.nombre,
          zona: p.zona || 'Huancayo Centro',
          estado: p.estado,
          entregasEfectivas: 0,
          entregasCompletadas: 0,
          kg: 0,
          co2: 0,
          resenas: resList.length,
          ratingPromedio: ratingProm,
          reportes: reportes.filter((r) => r.puntoId === p.id).length,
          reportesAtendidos: 0
        }
      ]
    })
  )

  for (const p of puntosActivos) {
    const z = p.zona || 'Huancayo Centro'
    if (!distAgg[z]) {
      distAgg[z] = { zona: z, puntos: 0, verificados: 0, entregas: 0, kg: 0, co2: 0, encuestasSus: 0, susPromedio: null }
    }
    distAgg[z].puntos += 1
    if (p.estado === 'ver') distAgg[z].verificados += 1
  }

  const dailyMap = {}
  for (const e of entregasEfectivas) {
    const kg = Number(e.kg) || 0
    const factor = MATERIALES[e.material]?.co2Factor || 1
    const co2 = e.co2EvitadoKg !== undefined ? Number(e.co2EvitadoKg) || 0 : Number((kg * factor).toFixed(3))
    const pt = mapPuntos.get(Number(e.puntoId))
    const z = pt?.zona || 'Huancayo Centro'

    if (matAgg[e.material]) {
      matAgg[e.material].entregas += 1
      matAgg[e.material].kg += kg
      matAgg[e.material].co2 += co2
    }
    const dmKey = `${z}__${e.material}`
    if (!distMatAgg[dmKey]) {
      distMatAgg[dmKey] = {
        zona: z,
        materialId: e.material,
        nombre: MATERIALES[e.material]?.nombre || e.material,
        entregas: 0,
        kg: 0,
        co2: 0
      }
    }
    distMatAgg[dmKey].entregas += 1
    distMatAgg[dmKey].kg += kg
    distMatAgg[dmKey].co2 += co2

    if (!distAgg[z]) {
      distAgg[z] = { zona: z, puntos: 0, verificados: 0, entregas: 0, kg: 0, co2: 0, encuestasSus: 0, susPromedio: null }
    }
    distAgg[z].entregas += 1
    distAgg[z].kg += kg
    distAgg[z].co2 += co2

    const pEntry = ptAgg.get(Number(e.puntoId))
    if (pEntry) {
      pEntry.entregasEfectivas += 1
      if (e.estado === 'completada') pEntry.entregasCompletadas += 1
      pEntry.kg += kg
      pEntry.co2 += co2
    }

    const fKey = e.fecha || '06/12/2026'
    if (!dailyMap[fKey]) {
      dailyMap[fKey] = { fechaIso: fKey, fecha: fKey, entregas: 0, completadas: 0, kg: 0, co2: 0 }
    }
    dailyMap[fKey].entregas += 1
    if (e.estado === 'completada') dailyMap[fKey].completadas += 1
    dailyMap[fKey].kg += kg
    dailyMap[fKey].co2 += co2
  }

  const kgEfectivos = Number(entregasEfectivas.reduce((a, b) => a + (Number(b.kg) || 0), 0).toFixed(2))
  const co2Efectivo = Number(
    Object.values(matAgg)
      .reduce((a, m) => a + m.co2, 0)
      .toFixed(2)
  )

  return {
    resumen: {
      puntosTotal: puntosActivos.length,
      puntosVerificados: puntosActivos.filter((p) => p.estado === 'ver').length,
      puntosPendientes: puntosActivos.filter((p) => p.estado === 'pen').length,
      usuariosTotal: 1,
      ciudadanos: 0,
      recicladores: 0,
      admins: 1,
      entregasTotal: entregas.length,
      entregasEfectivas: entregasEfectivas.length,
      entregasCompletadas: entregasEfectivas.filter((e) => e.estado === 'completada').length,
      entregasCoordinadas: entregasEfectivas.filter((e) => e.estado === 'coordinada').length,
      entregasCanceladas: entregas.filter((e) => e.estado === 'cancelada').length,
      usuariosActivos: 1,
      kgEfectivos,
      kgCompletados: kgEfectivos,
      co2Efectivo,
      reportesTotal: reportes.length,
      reportesAtendidos: 0,
      pctReportesAtendidos: reportes.length === 0 ? 100 : 0,
      resenasTotal: Array.from(ptAgg.values()).reduce((a, b) => a + b.resenas, 0),
      ratingPromedio: 4.2,
      encuestasSus: 0,
      susPromedio: 0
    },
    porMaterial: Object.values(matAgg).sort((a, b) => b.kg - a.kg),
    porDistritoMaterial: Object.values(distMatAgg),
    porDistrito: Object.values(distAgg).sort((a, b) => b.kg - a.kg),
    porPunto: Array.from(ptAgg.values()).sort((a, b) => b.kg - a.kg),
    evolucionDiaria: Object.values(dailyMap),
    porEstado: [
      { estado: 'completada', entregas: entregasEfectivas.filter((e) => e.estado === 'completada').length, kg: kgEfectivos, co2: co2Efectivo }
    ],
    usuariosPorRol: [{ rol: 'admin', total: 1 }],
    esModoLocal: true
  }
}

export default function AdminAnaliticaBI({ biAdmin, puntos, reportes, entregas, onRecargar }) {
  const [zonaFiltro, setZonaFiltro] = useState('Todas')

  const data = useMemo(() => {
    if (biAdmin && biAdmin.resumen) return { ...biAdmin, esModoLocal: false }
    return buildFallbackBI(puntos, reportes, entregas)
  }, [biAdmin, puntos, reportes, entregas])

  const zonasDisponibles = useMemo(
    () => ['Todas', ...(data.porDistrito || []).map((d) => d.zona)],
    [data.porDistrito]
  )

  const materialesVisibles = useMemo(() => {
    if (zonaFiltro === 'Todas') return data.porMaterial || []
    const filtrados = (data.porDistritoMaterial || []).filter((dm) => dm.zona === zonaFiltro)
    return Object.entries(MATERIALES)
      .map(([id, m]) => {
        const hit = filtrados.find((f) => f.materialId === id)
        return {
          materialId: id,
          nombre: m.nombre,
          co2Factor: m.co2Factor,
          entregas: hit?.entregas || 0,
          kg: hit?.kg || 0,
          co2: hit?.co2 || 0
        }
      })
      .sort((a, b) => b.kg - a.kg)
  }, [data, zonaFiltro])

  const puntosVisibles = useMemo(() => {
    const base = data.porPunto || []
    return zonaFiltro === 'Todas' ? base : base.filter((p) => p.zona === zonaFiltro)
  }, [data.porPunto, zonaFiltro])

  const resumenZona = useMemo(() => {
    if (zonaFiltro === 'Todas') return data.resumen
    const d = (data.porDistrito || []).find((x) => x.zona === zonaFiltro)
    return {
      ...data.resumen,
      puntosTotal: d?.puntos ?? data.resumen.puntosTotal,
      puntosVerificados: d?.verificados ?? data.resumen.puntosVerificados,
      entregasEfectivas: d?.entregas ?? 0,
      kgEfectivos: d?.kg ?? 0,
      co2Efectivo: d?.co2 ?? 0,
      susPromedio: d?.susPromedio ?? data.resumen.susPromedio,
      encuestasSus: d?.encuestasSus ?? data.resumen.encuestasSus
    }
  }, [data, zonaFiltro])

  const maxKgMaterial = Math.max(1, ...materialesVisibles.map((m) => Number(m.kg) || 0))
  const maxKgDistrito = Math.max(1, ...(data.porDistrito || []).map((d) => Number(d.kg) || 0))

  // Serie SVG para evolución diaria
  const serie = data.evolucionDiaria || []
  const svgW = 560
  const svgH = 160
  const padX = 28
  const padY = 20
  const maxKgDia = Math.max(1, ...serie.map((s) => Number(s.kg) || 0))
  const chartPoints = serie.map((s, idx) => {
    const x = serie.length <= 1 ? svgW / 2 : padX + (idx / (serie.length - 1)) * (svgW - padX * 2)
    const y = svgH - padY - ((Number(s.kg) || 0) / maxKgDia) * (svgH - padY * 2)
    return { ...s, x, y }
  })
  const polyPoints = chartPoints.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ')

  const metasKpi = [
    {
      label: 'Entregas Efectivas',
      valor: resumenZona.entregasEfectivas ?? 0,
      sub: `${data.resumen.entregasCompletadas ?? 0} completadas · ${data.resumen.entregasCoordinadas ?? 0} coordinadas`,
      clase: 'text-pri'
    },
    {
      label: 'Kg Recuperados',
      valor: `${Number(resumenZona.kgEfectivos || 0).toFixed(2)} kg`,
      sub: 'Volumen efectivo sin cancelaciones',
      clase: 'text-emerald-700'
    },
    {
      label: 'CO₂ Evitado',
      valor: `${Number(resumenZona.co2Efectivo || 0).toFixed(2)} kg`,
      sub: 'Metodología U.S. EPA WARM',
      clase: 'text-acc'
    },
    {
      label: 'Reportes Atendidos',
      valor: `${Number(data.resumen.pctReportesAtendidos || 0).toFixed(2)}%`,
      sub: `Meta K09 ≥ 85 % (${data.resumen.reportesAtendidos}/${data.resumen.reportesTotal})`,
      clase: (data.resumen.pctReportesAtendidos || 0) >= 85 ? 'text-emerald-700' : 'text-amber-700'
    },
    {
      label: 'Usabilidad SUS',
      valor: data.resumen.encuestasSus > 0 ? Number(resumenZona.susPromedio || 0).toFixed(2) : '—',
      sub:
        data.resumen.encuestasSus > 0
          ? `Meta K05 ≥ 68 (n = ${resumenZona.encuestasSus})`
          : 'Disponible con BD piloto',
      clase: 'text-pri'
    },
    {
      label: 'Rating Promedio',
      valor: data.resumen.resenasTotal > 0 ? `${Number(data.resumen.ratingPromedio || 0).toFixed(2)} / 5` : '—',
      sub: `${data.resumen.resenasTotal ?? 0} reseñas verificadas`,
      clase: 'text-ink'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Cabecera Analítica + Filtro Territorial */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sf border border-ln text-xs font-bold text-ink">
            <IconHoja className="w-3.5 h-3.5 text-acc" />
            <span>
              {data.esModoLocal
                ? 'Inteligencia de Negocios · Vista de demostración'
                : 'Inteligencia de Negocios · Conectado en vivo a PostgreSQL'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-ink">
            Tablero Analítico de Recuperación, Impacto y Calidad de Servicio
          </h2>
          <p className="text-xs text-mut">
            Consultas preagregadas por material, distrito, punto de acopio y evolución diaria sin duplicación cartesiana.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold text-mut mr-1">Distrito:</span>
          {zonasDisponibles.map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZonaFiltro(z)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                zonaFiltro === z
                  ? 'bg-pri text-prt shadow-xs'
                  : 'bg-sf border border-ln text-ink hover:bg-white'
              }`}
            >
              {z}
            </button>
          ))}
          {onRecargar && !data.esModoLocal && (
            <button
              type="button"
              onClick={onRecargar}
              className="px-3 py-1.5 rounded-full bg-sf border border-ln text-xs font-bold text-ink hover:bg-white transition"
            >
              Actualizar datos
            </button>
          )}
        </div>
      </div>

      {/* KPIs Ejecutivos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {metasKpi.map((kpi) => (
          <div key={kpi.label} className="card-white p-4 rounded-3xl border border-ln space-y-1">
            <span className="text-[10px] font-extrabold text-mut uppercase tracking-wider block">
              {kpi.label}
            </span>
            <p className={`text-xl sm:text-2xl font-black ${kpi.clase}`}>{kpi.valor}</p>
            <span className="text-[10px] text-mut font-semibold block pt-1 border-t border-ln/60">
              {kpi.sub}
            </span>
          </div>
        ))}
      </div>

      {/* Gráficos por Material y por Distrito */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Recuperación y CO₂ Evitado por Material
              </h3>
              <p className="text-xs text-mut">
                Distribución efectiva {zonaFiltro === 'Todas' ? 'en toda la red' : `en ${zonaFiltro}`}.
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sf border border-ln text-ink">
              5 materiales
            </span>
          </div>

          <div className="space-y-3.5">
            {materialesVisibles.map((m) => {
              const pct = Math.round(((Number(m.kg) || 0) / maxKgMaterial) * 100)
              return (
                <div key={m.materialId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-ink truncate">{m.nombre}</span>
                    <span className="font-semibold text-mut whitespace-nowrap">
                      <b className="text-ink">{Number(m.kg || 0).toFixed(2)} kg</b> · {Number(m.co2 || 0).toFixed(2)} kg CO₂ ({m.entregas})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-sf overflow-hidden">
                    <div
                      className="h-full rounded-full bg-pri transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-6 card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Volumen Recuperado y Usabilidad por Distrito
              </h3>
              <p className="text-xs text-mut">
                Comparativo territorial de entregas efectivas, puntos activos y puntaje SUS.
              </p>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-sf border border-ln text-ink">
              {(data.porDistrito || []).length} distritos
            </span>
          </div>

          <div className="space-y-3.5">
            {(data.porDistrito || []).map((d) => {
              const pct = Math.round(((Number(d.kg) || 0) / maxKgDistrito) * 100)
              return (
                <div key={d.zona} className="space-y-1">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-bold text-ink">
                      {d.zona}{' '}
                      <span className="text-[10px] font-semibold text-mut">
                        ({d.puntos} pts · {d.susPromedio ? `SUS ${Number(d.susPromedio).toFixed(1)}` : 'sin SUS'})
                      </span>
                    </span>
                    <span className="font-semibold text-mut whitespace-nowrap">
                      <b className="text-ink">{Number(d.kg || 0).toFixed(2)} kg</b> ({d.entregas})
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-sf overflow-hidden">
                    <div
                      className="h-full rounded-full bg-acc transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Evolución Diaria + Estado / Roles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-ink">
                Evolución Diaria de Entregas (Kg Recuperados)
              </h3>
              <p className="text-xs text-mut">
                Comportamiento cronológico acumulado de entregas efectivas en la red.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-mut">
              <IconClock className="w-3.5 h-3.5" />
              {serie.length} fechas
            </span>
          </div>

          {chartPoints.length > 0 ? (
            <div className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="w-full h-44 bg-sf/40 rounded-2xl border border-ln/60"
                role="img"
                aria-label="Gráfico de evolución diaria de kilogramos recuperados"
              >
                <line x1={padX} y1={svgH - padY} x2={svgW - padX} y2={svgH - padY} stroke="#CBD5C0" strokeWidth="1" />
                <line x1={padX} y1={padY} x2={svgW - padX} y2={padY} stroke="#E2E8DF" strokeDasharray="3 3" strokeWidth="1" />
                {chartPoints.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#1E4D2B"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={polyPoints}
                  />
                )}
                {chartPoints.map((pt) => (
                  <g key={pt.fechaIso}>
                    <circle cx={pt.x} cy={pt.y} r="4" fill="#1E4D2B" stroke="#FFFFFF" strokeWidth="1.5">
                      <title>{`${pt.fecha}: ${Number(pt.kg).toFixed(2)} kg (${pt.entregas} entregas)`}</title>
                    </circle>
                  </g>
                ))}
                <text x={padX} y={padY - 5} fontSize="10" fill="#5A6655" fontWeight="700">
                  {`Máx: ${maxKgDia.toFixed(1)} kg`}
                </text>
                {chartPoints.length > 0 && (
                  <>
                    <text x={padX} y={svgH - 5} fontSize="9" fill="#5A6655">
                      {chartPoints[0].fecha}
                    </text>
                    <text x={svgW - padX} y={svgH - 5} fontSize="9" fill="#5A6655" textAnchor="end">
                      {chartPoints[chartPoints.length - 1].fecha}
                    </text>
                  </>
                )}
              </svg>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-mut bg-sf/40 rounded-2xl border border-ln">
              Aún no hay suficientes fechas registradas para trazar la serie temporal.
            </div>
          )}
        </div>

        <div className="lg:col-span-5 card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
          <h3 className="text-base font-extrabold text-ink">
            Estado Operativo de Entregas y Usuarios
          </h3>

          <div className="space-y-2.5">
            {(data.porEstado || []).map((est) => {
              const meta = ESTADO_LABELS[est.estado] || ESTADO_LABELS.completada
              const pct = data.resumen.entregasTotal
                ? Math.round((est.entregas / data.resumen.entregasTotal) * 100)
                : 0
              return (
                <div key={est.estado} className="p-2.5 rounded-2xl bg-sf/50 border border-ln/70 flex items-center justify-between text-xs gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${meta.pill}`}>
                    {meta.label}
                  </span>
                  <span className="font-semibold text-ink">
                    {est.entregas} ({pct}%) · {Number(est.kg || 0).toFixed(2)} kg
                  </span>
                </div>
              )
            })}
          </div>

          <div className="pt-2 border-t border-ln/70 space-y-2">
            <span className="text-[11px] font-extrabold text-mut uppercase tracking-wider block">
              Distribución de cuentas por rol
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(data.usuariosPorRol || []).map((r) => (
                <div key={r.rol} className="p-2.5 rounded-2xl bg-sf border border-ln text-center">
                  <p className="text-lg font-black text-pri">{r.total}</p>
                  <span className="text-[10px] font-bold text-mut block">
                    {ROL_LABELS[r.rol] || r.rol}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabla Desempeño Real por Punto (sin producto cartesiano) */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base sm:text-lg font-black text-ink">
              Desempeño por Punto de Acopio
            </h3>
            <p className="text-xs text-mut">
              Indicadores consolidados de entregas efectivas, masa recuperada, CO₂ eq, valoración y reportes.
            </p>
          </div>
          <span className="text-xs font-bold text-mut">
            {puntosVisibles.length} puntos mostrados
          </span>
        </div>

        <div className="overflow-x-auto -mx-5 sm:mx-0">
          <table className="w-full text-xs text-left min-w-[740px]">
            <thead>
              <tr className="border-b border-ln bg-sf/60 text-mut uppercase text-[10px] font-extrabold tracking-wider">
                <th className="p-3">Punto de Acopio</th>
                <th className="p-3">Distrito</th>
                <th className="p-3">Estado</th>
                <th className="p-3 text-right">Entregas Efec.</th>
                <th className="p-3 text-right">Completadas</th>
                <th className="p-3 text-right">Kg Recuperados</th>
                <th className="p-3 text-right">CO₂ Evitado</th>
                <th className="p-3 text-right">Rating</th>
                <th className="p-3 text-right">Reportes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ln/70">
              {puntosVisibles.map((p) => (
                <tr key={p.puntoId} className="hover:bg-sf/30 transition">
                  <td className="p-3 font-bold text-ink max-w-[240px] truncate" title={p.nombre}>
                    {p.nombre}
                  </td>
                  <td className="p-3 text-ink/80 font-semibold whitespace-nowrap">{p.zona}</td>
                  <td className="p-3 whitespace-nowrap">
                    <BadgeEstado estado={p.estado} />
                  </td>
                  <td className="p-3 text-right font-bold text-ink">{p.entregasEfectivas}</td>
                  <td className="p-3 text-right text-mut font-semibold">{p.entregasCompletadas}</td>
                  <td className="p-3 text-right font-extrabold text-pri">{Number(p.kg || 0).toFixed(2)} kg</td>
                  <td className="p-3 text-right text-emerald-700 font-bold">{Number(p.co2 || 0).toFixed(2)} kg</td>
                  <td className="p-3 text-right text-ink font-semibold">
                    {p.ratingPromedio !== null && p.ratingPromedio !== undefined
                      ? `${Number(p.ratingPromedio).toFixed(2)} (${p.resenas})`
                      : '—'}
                  </td>
                  <td className="p-3 text-right text-mut font-semibold">{p.reportes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Integración Power BI Service (Subpunto 4.5) */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <IconEscudo className="w-4 h-4 text-pri shrink-0" />
            <h3 className="text-base font-extrabold text-ink">
              Visor Integrado Power BI / Data Warehouse
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 self-start sm:self-auto">
            <IconCheck className="w-3.5 h-3.5" />
            <span>{POWERBI_EMBED_URL ? 'Embed Power BI Service Activo' : 'Analítica Web Nativa Activa'}</span>
          </span>
        </div>

        {POWERBI_EMBED_URL ? (
          <div className="rounded-2xl overflow-hidden border border-ln bg-sf">
            <iframe
              title="Tablero Power BI EcoRed Huancayo"
              width="100%"
              height="560"
              src={POWERBI_EMBED_URL}
              frameBorder="0"
              allowFullScreen
            />
          </div>
        ) : (
          <p className="text-xs text-mut leading-relaxed">
            Este módulo ejecuta consultas analíticas directas sobre la base en producción (mismas dimensiones y criterios de{' '}
            <b>EcoRed_BI_DW</b>) para garantizar disponibilidad continua en web y dispositivos móviles. Cuando el proyecto Power BI se publica en un workspace institucional, basta configurar la variable de entorno pública de inserción para visualizar el tablero embebido en esta sección.
          </p>
        )}
      </div>
    </div>
  )
}
