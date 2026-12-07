import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { MATERIALES } from '../data/materiales'
import { BadgeEstado, MaterialTag } from '../components/Ui'
import AdminAnaliticaBI from '../components/AdminAnaliticaBI'
import {
  IconEscudo,
  IconCheck,
  IconAlerta,
  IconPin,
  IconClock,
  IconUser,
  IconInfo
} from '../components/Icons'

const ESTADOS_ENTREGA_BADGE = {
  completada: { label: 'Completada', clase: 'bg-emerald-100 text-emerald-800' },
  coordinada: { label: 'Coordinada', clase: 'bg-amber-100 text-amber-800' },
  cancelada: { label: 'Cancelada', clase: 'bg-rose-100 text-rose-800' }
}

const ROLES_BADGE = {
  admin: { label: 'Admin', clase: 'bg-pri text-prt' },
  reciclador: { label: 'Reciclador', clase: 'bg-emerald-100 text-emerald-800' },
  ciudadano: { label: 'Ciudadano', clase: 'bg-sf text-ink border border-ln' }
}

export default function Admin() {
  const {
    usuario,
    puntos,
    reportes,
    entregas,
    adminMetrics,
    biAdmin,
    recargarBiAdmin,
    entregasAdmin,
    usuariosAdmin,
    cambiarEstadoPunto,
    cambiarRolUsuario,
    atenderReporte
  } = useApp()

  const [tabAdmin, setTabAdmin] = useState('operativa')
  const [filtroFecha, setFiltroFecha] = useState('todas')
  const [paginaEntregas, setPaginaEntregas] = useState(1)
  const [mostrarPilotoUsuarios, setMostrarPilotoUsuarios] = useState(false)

  if (!usuario || usuario.rol !== 'admin') {
    return (
      <div className="max-w-md mx-auto my-10 card-white p-8 rounded-3xl border border-ln text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-sf border border-ln flex items-center justify-center mx-auto text-acc">
          <IconEscudo className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-black text-ink">Acceso restringido a administradores</h1>
        <p className="text-xs text-mut leading-relaxed">
          Solo el equipo moderador con rol de administrador puede verificar puntos de acopio y atender reportes ciudadanos.
        </p>
        <Link to="/login" className="btn text-xs inline-flex">
          Iniciar sesión como Administrador
        </Link>
      </div>
    )
  }

  const puntosActivos = puntos.filter((p) => p.estado !== 'off')
  const puntosVerificados = puntos.filter((p) => p.estado === 'ver')
  const puntosPendientes = puntos.filter((p) => p.estado === 'pen')
  const entregasResumen = adminMetrics?.entregas
  const listaEntregas = entregasAdmin.length > 0 ? entregasAdmin : entregas
  const POR_PAGINA = 15
  const conteoPorFecha = {}
  const fechasDisponibles = []
  for (const e of listaEntregas) {
    if (!e.fecha) continue
    if (!conteoPorFecha[e.fecha]) {
      conteoPorFecha[e.fecha] = 0
      fechasDisponibles.push(e.fecha)
    }
    conteoPorFecha[e.fecha] += 1
  }
  const entregasFiltradas =
    filtroFecha === 'todas'
      ? listaEntregas
      : listaEntregas.filter((e) => e.fecha === filtroFecha)
  const totalPaginas = Math.max(1, Math.ceil(entregasFiltradas.length / POR_PAGINA))
  const paginaActual = Math.min(paginaEntregas, totalPaginas)
  const inicioPag = (paginaActual - 1) * POR_PAGINA
  const entregasPaginadas = entregasFiltradas.slice(inicioPag, inicioPag + POR_PAGINA)
  const cuentasActivas = usuariosAdmin.filter((u) => !u.esPiloto)
  const pilotoCount = usuariosAdmin.length - cuentasActivas.length
  const usuariosVisibles = mostrarPilotoUsuarios ? usuariosAdmin : cuentasActivas

  // KPIs del sistema
  const kpis = [
    {
      label: 'Puntos en Catálogo',
      valor: puntosActivos.length,
      meta: 'Centros registrados',
      clase: 'text-pri'
    },
    {
      label: 'Puntos Verificados',
      valor: puntosVerificados.length,
      meta: `${Math.round((puntosVerificados.length / Math.max(1, puntosActivos.length)) * 100)}% verificados`,
      clase: 'text-emerald-700'
    },
    {
      label: 'Pendientes Revisión',
      valor: puntosPendientes.length,
      meta: 'Nuevas propuestas',
      clase: 'text-amber-700'
    },
    {
      label: 'Reportes Abiertos',
      valor: reportes.length,
      meta: 'Alertas ciudadanas',
      clase: 'text-rose-700'
    },
    {
      label: 'Entregas Registradas',
      valor: entregasResumen?.total_registros ?? entregasResumen?.total_entregas ?? entregas.length,
      meta: entregasResumen
        ? `${entregasResumen.total_entregas} efectivas · ${Number(entregasResumen.total_kg || 0).toFixed(1)} kg`
        : 'Participación acumulada',
      clase: 'text-acc'
    }
  ]

  const maxMaterial = Math.max(
    1,
    ...Object.keys(MATERIALES).map(
      (m) => puntosActivos.filter((p) => p.materiales.includes(m)).length
    )
  )

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Cabecera del Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sf border border-ln text-ink text-xs font-bold">
            <IconEscudo className="w-3.5 h-3.5 text-acc" />
            <span>Moderación y Calidad de Información</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
            Panel de Administración
          </h1>
          <p className="text-xs text-mut">
            Gestión de puntos de acopio, validación de inspección en campo, resolución de reportes vecinales e inteligencia de negocios.
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-full bg-sf border border-ln self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTabAdmin('operativa')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
              tabAdmin === 'operativa'
                ? 'bg-pri text-prt shadow-xs'
                : 'text-ink hover:text-pri'
            }`}
          >
            Gestión Operativa
          </button>
          <button
            type="button"
            onClick={() => setTabAdmin('bi')}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
              tabAdmin === 'bi'
                ? 'bg-pri text-prt shadow-xs'
                : 'text-ink hover:text-pri'
            }`}
          >
            Analítica BI
          </button>
        </div>
      </div>

      {tabAdmin === 'bi' ? (
        <AdminAnaliticaBI
          biAdmin={biAdmin}
          puntos={puntos}
          reportes={reportes}
          entregas={entregasAdmin.length > 0 ? entregasAdmin : entregas}
          onRecargar={recargarBiAdmin}
        />
      ) : (
        <>

      {/* Tarjetas de Indicadores Clave (KPI) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="card-white p-4 sm:p-5 rounded-3xl border border-ln space-y-1">
            <span className="text-[11px] font-bold text-mut uppercase tracking-wider block">
              {kpi.label}
            </span>
            <p className={`text-2xl sm:text-3xl font-black ${kpi.clase}`}>
              {kpi.valor}
            </p>
            <span className="text-[10px] text-mut font-semibold block pt-1 border-t border-ln/60">
              {kpi.meta}
            </span>
          </div>
        ))}
      </div>

      {/* Directorio y Moderación de Puntos */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-ink">
              Directorio de Puntos y Estado de Verificación
            </h2>
            <p className="text-xs text-mut">
              Permite certificar la inspección física o actualizar estados operativos.
            </p>
          </div>
          <span className="text-xs font-bold text-mut">
            {puntos.length} puntos totales
          </span>
        </div>

        <div className="overflow-x-auto -mx-5 sm:mx-0">
          <table className="w-full text-xs text-left min-w-[700px]">
            <thead>
              <tr className="border-b border-ln bg-sf/60 text-mut uppercase text-[10px] font-extrabold tracking-wider">
                <th className="p-3">Punto de Acopio</th>
                <th className="p-3">Distrito</th>
                <th className="p-3">Materiales</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Última Verificación</th>
                <th className="p-3 text-right">Acciones de Moderación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ln/70">
              {puntos.map((p) => (
                <tr key={p.id} className="hover:bg-sf/30 transition">
                  <td className="p-3 font-bold text-ink">
                    <Link
                      to={`/punto/${p.id}`}
                      className="hover:underline hover:text-acc block max-w-xs truncate"
                      title={p.nombre}
                    >
                      {p.nombre}
                    </Link>
                    <span className="text-[10px] text-mut font-normal block truncate">
                      {p.direccion}
                    </span>
                  </td>

                  <td className="p-3 font-semibold text-ink/80 whitespace-nowrap">
                    {p.zona}
                  </td>

                  <td className="p-3">
                    <div className="flex flex-wrap gap-1 max-w-[180px]">
                      {p.materiales.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-full bg-sf text-[10px] font-semibold text-ink/80"
                        >
                          {MATERIALES[m]?.nombre.split(' ')[0] || m}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="p-3 whitespace-nowrap">
                    <BadgeEstado estado={p.estado} />
                  </td>

                  <td className="p-3 whitespace-nowrap text-mut font-medium">
                    {p.verificado}
                  </td>

                  <td className="p-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {p.estado !== 'ver' && (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoPunto(p.id, 'ver')}
                          className="px-3 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px] transition shadow-xs"
                          title="Aprobar e inspeccionar con fecha de hoy"
                        >
                          Aprobar / Verificar
                        </button>
                      )}

                      {p.estado === 'ver' && (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoPunto(p.id, 'pen')}
                          className="px-2.5 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-[11px] transition"
                          title="Poner en revisión"
                        >
                          Revisar
                        </button>
                      )}

                      {p.estado !== 'off' ? (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoPunto(p.id, 'off')}
                          className="px-2.5 py-1 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-[11px] transition"
                          title="Desactivar temporalmente"
                        >
                          Desactivar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoPunto(p.id, 'ver')}
                          className="px-2.5 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px] transition"
                        >
                          Reactivar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sección 2: Reportes Ciudadanos y Estadísticas por Material */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Reportes Ciudadanos */}
        <div className="lg:col-span-6 card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-ink">
                Reportes Ciudadanos de Incidencias
              </h2>
              <p className="text-xs text-mut">
                Alertas enviadas por usuarios sobre cambios de horario o estado de puntos.
              </p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
              {reportes.length} activos
            </span>
          </div>

          {reportes.length > 0 ? (
            <div className="space-y-3">
              {reportes.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl bg-[#FAFDF7] border border-ln space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-ink block">
                        {rep.punto}
                      </span>
                      <span className="text-[11px] font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-md inline-block mt-0.5">
                        {rep.motivo}
                      </span>
                    </div>
                    <span className="text-[10px] text-mut font-semibold whitespace-nowrap">
                      {rep.fecha}
                    </span>
                  </div>

                  <p className="text-xs text-mut leading-relaxed italic">
                    "{rep.detalle}"
                  </p>

                  <div className="pt-2 border-t border-ln/60 flex items-center justify-between text-[11px]">
                    <span className="text-mut">
                      Reportó: <b>{rep.reportadoPor}</b>
                    </span>
                    <button
                      type="button"
                      onClick={() => atenderReporte(rep.id)}
                      className="px-3 py-1 rounded-full bg-pri text-prt font-bold hover:brightness-110 transition shadow-xs"
                    >
                      Marcar Atendido
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-sf/30 rounded-2xl border border-ln text-xs text-mut">
              <IconCheck className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <p className="font-bold text-ink">Sin reportes pendientes</p>
              <p className="mt-0.5">
                La información de los puntos de acopio se encuentra al día.
              </p>
            </div>
          )}
        </div>

        {/* Cobertura por Material */}
        <div className="lg:col-span-6 card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-ink">
              Cobertura de Materiales en Huancayo
            </h2>
            <p className="text-xs text-mut">
              Proporción de puntos que reciben cada tipo de material reciclable.
            </p>
          </div>

          <div className="space-y-4">
            {Object.entries(MATERIALES).map(([id, m]) => {
              const count = puntosActivos.filter((p) =>
                p.materiales.includes(id)
              ).length
              const porcentaje = Math.round((count / maxMaterial) * 100)

              return (
                <div key={id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ink flex items-center gap-1.5">
                      <span>{m.nombre}</span>
                    </span>
                    <span className="font-semibold text-mut">
                      <b>{count}</b> puntos ({porcentaje}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-sf overflow-hidden">
                    <div
                      className="h-full rounded-full bg-acc transition-all duration-500"
                      style={{ width: `${porcentaje}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Sección 3: Últimas Entregas Registradas en la Red */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-ink">
              Últimas Entregas Registradas en la Red
            </h2>
            <p className="text-xs text-mut">
              Consolidado global de entregas realizadas en los puntos de acopio de Huancayo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {fechasDisponibles.length > 0 && (
              <select
                aria-label="Filtrar entregas por fecha"
                value={filtroFecha}
                onChange={(ev) => {
                  setFiltroFecha(ev.target.value)
                  setPaginaEntregas(1)
                }}
                className="px-3 py-1.5 rounded-full bg-sf border border-ln text-xs font-bold text-ink focus:outline-none focus:ring-2 focus:ring-pri/30"
              >
                <option value="todas">Todas las fechas ({fechasDisponibles.length} días)</option>
                {fechasDisponibles.map((f) => (
                  <option key={f} value={f}>
                    {f} ({conteoPorFecha[f]})
                  </option>
                ))}
              </select>
            )}
            <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-sf border border-ln text-ink/80">
              {entregasResumen
                ? `${entregasResumen.total_registros ?? entregasResumen.total_entregas} totales · ${Number(entregasResumen.total_kg || 0).toFixed(1)} kg · ${Number(entregasResumen.total_co2 || 0).toFixed(1)} kg CO₂`
                : `${listaEntregas.length} registradas`}
            </span>
          </div>
        </div>

        {entregasFiltradas.length > 0 ? (
          <>
            <div className="overflow-x-auto -mx-5 sm:mx-0">
              <table className="w-full text-xs text-left min-w-[720px]">
                <thead>
                  <tr className="border-b border-ln bg-sf/60 text-mut uppercase text-[10px] font-extrabold tracking-wider">
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Usuario</th>
                    <th className="p-3">Punto de Acopio</th>
                    <th className="p-3">Material</th>
                    <th className="p-3">Peso</th>
                    <th className="p-3">CO₂ Evitado</th>
                    <th className="p-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ln/70">
                  {entregasPaginadas.map((e) => {
                    const estadoInfo = ESTADOS_ENTREGA_BADGE[e.estado] || {
                      label: e.estado || 'Registrada',
                      clase: 'bg-sf text-ink'
                    }
                    const co2Val =
                      e.co2EvitadoKg !== undefined && e.co2EvitadoKg !== null
                        ? Number(e.co2EvitadoKg)
                        : (Number(e.kg) || 0) * (MATERIALES[e.material]?.co2Factor || 1.0)
                    return (
                      <tr key={e.id} className="hover:bg-sf/30 transition">
                        <td className="p-3 whitespace-nowrap text-mut font-medium">
                          {e.fecha}
                        </td>
                        <td className="p-3">
                          <span className="font-bold text-ink block">
                            {e.usuarioNombre || usuario.nombre}
                          </span>
                          {e.usuarioRol && (
                            <span className="text-[10px] text-mut uppercase font-semibold">
                              {e.usuarioRol}
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <Link
                            to={`/punto/${e.puntoId}`}
                            className="font-semibold text-ink hover:underline hover:text-acc block max-w-xs truncate"
                            title={e.puntoNombre}
                          >
                            {e.puntoNombre}
                          </Link>
                          {e.zona && (
                            <span className="text-[10px] text-mut block">
                              {e.zona}
                            </span>
                          )}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <MaterialTag tipo={e.material} small />
                        </td>
                        <td className="p-3 whitespace-nowrap font-extrabold text-ink">
                          {e.kg} kg
                        </td>
                        <td className="p-3 whitespace-nowrap font-semibold text-emerald-700">
                          ~{co2Val.toFixed(2)} kg
                        </td>
                        <td className="p-3 text-right whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${estadoInfo.clase}`}>
                            {estadoInfo.label}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="pt-3 border-t border-ln/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="text-mut font-medium">
                Mostrando {inicioPag + 1}–{Math.min(inicioPag + POR_PAGINA, entregasFiltradas.length)} de {entregasFiltradas.length} entregas · Página {paginaActual} de {totalPaginas}
              </span>
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={paginaActual <= 1}
                  onClick={() => setPaginaEntregas((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-full bg-sf border border-ln font-bold text-ink hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={paginaActual >= totalPaginas}
                  onClick={() => setPaginaEntregas((p) => Math.min(totalPaginas, p + 1))}
                  className="px-3 py-1.5 rounded-full bg-sf border border-ln font-bold text-ink hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Siguiente
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center bg-sf/30 rounded-2xl border border-ln text-xs text-mut">
            No se encontraron entregas registradas para la fecha seleccionada.
          </div>
        )}
      </div>

      {/* Sección 4: Gestión de Usuarios y Roles */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-black text-ink">
              Gestión de Usuarios y Roles
            </h2>
            <p className="text-xs text-mut">
              Habilita cuentas de recicladores formalizados sin ingresar a Supabase. Las cuentas piloto BI son de solo lectura y cada cambio aplica al volver a iniciar sesión.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {pilotoCount > 0 && (
              <button
                type="button"
                onClick={() => setMostrarPilotoUsuarios((v) => !v)}
                className="px-3 py-1.5 rounded-full bg-sf border border-ln text-xs font-bold text-ink hover:bg-white transition"
              >
                {mostrarPilotoUsuarios
                  ? 'Ocultar cuentas piloto BI'
                  : `Mostrar cuentas piloto BI (${pilotoCount})`}
              </button>
            )}
            <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-sf border border-ln text-ink/80">
              {cuentasActivas.length} {cuentasActivas.length === 1 ? 'cuenta activa' : 'cuentas activas'}
            </span>
          </div>
        </div>

        {usuariosVisibles.length > 0 ? (
          <div className="overflow-x-auto -mx-5 sm:mx-0">
            <table className="w-full text-xs text-left min-w-[680px]">
              <thead>
                <tr className="border-b border-ln bg-sf/60 text-mut uppercase text-[10px] font-extrabold tracking-wider">
                  <th className="p-3">Usuario</th>
                  <th className="p-3">Correo</th>
                  <th className="p-3">Zona</th>
                  <th className="p-3">Rol actual</th>
                  <th className="p-3">Registro</th>
                  <th className="p-3 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ln/70">
                {usuariosVisibles.map((u) => {
                  const rolInfo = ROLES_BADGE[u.rol] || ROLES_BADGE.ciudadano
                  return (
                    <tr key={u.id} className="hover:bg-sf/30 transition">
                      <td className="p-3 font-bold text-ink">
                        <span className="inline-flex items-center gap-1.5">
                          <IconUser className="w-3.5 h-3.5 text-mut shrink-0" />
                          <span>{u.nombre}</span>
                        </span>
                      </td>
                      <td className="p-3 text-mut font-medium">
                        {u.email}
                      </td>
                      <td className="p-3 whitespace-nowrap text-ink/80 font-semibold">
                        {u.zona || 'Huancayo'}
                      </td>
                      <td className="p-3 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${rolInfo.clase}`}>
                          {rolInfo.label}
                        </span>
                      </td>
                      <td className="p-3 whitespace-nowrap text-mut font-medium">
                        {u.creadoEn || '—'}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap">
                        {u.rol === 'admin' ? (
                          <span className="text-[11px] font-semibold text-mut">Administrador</span>
                        ) : u.esPiloto ? (
                          <span className="text-[11px] font-semibold text-mut">Piloto BI (solo lectura)</span>
                        ) : u.rol === 'ciudadano' ? (
                          <button
                            type="button"
                            onClick={() => cambiarRolUsuario(u.id, 'reciclador')}
                            className="px-3 py-1 rounded-full bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[11px] transition"
                          >
                            Promover a Reciclador
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => cambiarRolUsuario(u.id, 'ciudadano')}
                            className="px-3 py-1 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-[11px] transition"
                          >
                            Cambiar a Ciudadano
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center bg-sf/30 rounded-2xl border border-ln text-xs text-mut">
            No hay cuentas activas registradas en la base de datos por ahora.
          </div>
        )}
      </div>
        </>
      )}
    </div>
  )
}
