import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MATERIALES } from '../data/materiales'
import { useApp } from '../context/AppContext'
import { Campo, MaterialTag } from '../components/Ui'
import {
  IconUser,
  IconCheck,
  IconHoja,
  IconPin,
  IconCalendario,
  IconEscudo,
  IconFlechaDerecha
} from '../components/Icons'

const ESTADOS_ENTREGA = {
  completada: { label: 'Completada', clase: 'text-emerald-800 bg-emerald-100' },
  coordinada: { label: 'Coordinada', clase: 'text-amber-800 bg-amber-100' },
  cancelada: { label: 'Cancelada', clase: 'text-rose-800 bg-rose-100' }
}

export default function Cuenta() {
  const {
    usuario,
    setUsuario,
    puntos,
    entregas,
    entregasRed,
    registrarEntrega,
    proponerPunto,
    notificar
  } = useApp()

  const navigate = useNavigate()

  // Subtabs para usuario logueado
  const [subTab, setSubTab] = useState('entregas') // 'entregas' | 'red' | 'nueva_entrega' | 'proponer'
  const [soloMiZona, setSoloMiZona] = useState(false)
  const [filtroFechaRed, setFiltroFechaRed] = useState('todas')
  const [paginaRed, setPaginaRed] = useState(1)

  // Estados para registrar entrega
  const [entMaterial, setEntMaterial] = useState('pet')
  const [entKg, setEntKg] = useState('3.5')
  const [entPuntoId, setEntPuntoId] = useState(puntos[0]?.id || 1)
  const [entFecha, setEntFecha] = useState(() => new Date().toISOString().slice(0, 10))

  // Estados para proponer punto
  const [propNombre, setPropNombre] = useState('')
  const [propZona, setPropZona] = useState('El Tambo')
  const [propTipo, setPropTipo] = useState('Centro de Acopio Vecinal')
  const [propDireccion, setPropDireccion] = useState('')
  const [propReferencia, setPropReferencia] = useState('')
  const [propMateriales, setPropMateriales] = useState(['pet', 'papel'])
  const [propHorario, setPropHorario] = useState('Lunes a Viernes 8:00 - 15:00')
  const [propTelefono, setPropTelefono] = useState('')

  // Si no hay usuario logueado, redirigir a /login
  if (!usuario) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-sf border border-ln flex items-center justify-center mx-auto text-ink">
          <IconUser className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-ink">Inicia sesión para continuar</h2>
        <p className="text-xs text-mut max-w-sm mx-auto">
          Para ver tu historial de entregas o registrar nuevas actividades necesitas identificarte en la plataforma.
        </p>
        <div className="pt-2">
          <Link to="/login" className="btn text-xs font-bold !py-2.5 px-6">
            Ir a Iniciar Sesión / Registro
          </Link>
        </div>
      </div>
    )
  }

  // Métricas de impacto (excluye entregas canceladas)
  const entregasEfectivas = entregas.filter((e) => e.estado !== 'cancelada')
  const totalKg = entregasEfectivas.reduce((acc, curr) => acc + (parseFloat(curr.kg) || 0), 0)
  const totalCO2 = entregasEfectivas.reduce((acc, curr) => {
    if (curr.co2EvitadoKg !== undefined && curr.co2EvitadoKg !== null) {
      return acc + (parseFloat(curr.co2EvitadoKg) || 0)
    }
    const factor = MATERIALES[curr.material]?.co2Factor || 1.0
    return acc + (parseFloat(curr.kg) || 0) * factor
  }, 0)

  const POR_PAGINA_RED = 15
  const entregasRedLista = entregasRed?.entregas || []
  const entregasRedPorZona = soloMiZona && usuario.zona
    ? entregasRedLista.filter((e) => e.zona === usuario.zona)
    : entregasRedLista
  const conteoFechasRed = {}
  const fechasRed = []
  for (const e of entregasRedPorZona) {
    if (!e.fecha) continue
    if (!conteoFechasRed[e.fecha]) {
      conteoFechasRed[e.fecha] = 0
      fechasRed.push(e.fecha)
    }
    conteoFechasRed[e.fecha] += 1
  }
  const entregasRedFiltradas =
    filtroFechaRed === 'todas'
      ? entregasRedPorZona
      : entregasRedPorZona.filter((e) => e.fecha === filtroFechaRed)
  const totalPaginasRed = Math.max(1, Math.ceil(entregasRedFiltradas.length / POR_PAGINA_RED))
  const paginaActualRed = Math.min(paginaRed, totalPaginasRed)
  const inicioRed = (paginaActualRed - 1) * POR_PAGINA_RED
  const entregasRedPaginadas = entregasRedFiltradas.slice(inicioRed, inicioRed + POR_PAGINA_RED)

  const handleGuardarEntrega = (e) => {
    e.preventDefault()
    const puntoSel = puntos.find((p) => p.id === Number(entPuntoId))
    registrarEntrega({
      material: entMaterial,
      materialNombre: MATERIALES[entMaterial]?.nombre || entMaterial,
      kg: entKg,
      puntoId: entPuntoId,
      puntoNombre: puntoSel ? puntoSel.nombre : 'Punto no especificado',
      fecha: entFecha
    })
    setSubTab('entregas')
  }

  const handleGuardarPropuesta = (e) => {
    e.preventDefault()
    proponerPunto({
      nombre: propNombre,
      tipo: propTipo,
      zona: propZona,
      direccion: propDireccion,
      referencia: propReferencia,
      materiales: propMateriales,
      horario: propHorario,
      telefono: propTelefono
    })
    setPropNombre('')
    setPropDireccion('')
    setPropReferencia('')
    setSubTab('entregas')
  }

  const toggleMaterialPropuesta = (matId) => {
    if (propMateriales.includes(matId)) {
      if (propMateriales.length > 1) {
        setPropMateriales(propMateriales.filter((x) => x !== matId))
      }
    } else {
      setPropMateriales([...propMateriales, matId])
    }
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Cabecera del Perfil Ciudadano */}
      <div className="card-white p-6 sm:p-7 rounded-3xl border border-ln flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-pri text-prt flex items-center justify-center text-xl font-black shadow-sm">
            {usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-ink">
                {usuario.nombre}
              </h1>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sf border border-ln text-ink uppercase">
                {usuario.rol}
              </span>
            </div>
            <p className="text-xs text-mut mt-0.5">
              {usuario.email} · {usuario.zona || 'Huancayo'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {usuario.rol === 'admin' && (
            <button
              onClick={() => navigate('/admin')}
              className="btn !bg-acc text-xs !py-2"
            >
              <IconEscudo className="w-3.5 h-3.5" />
              <span>Panel de Administración</span>
            </button>
          )}
          <button
            onClick={() => {
              setUsuario(null)
              notificar('Has cerrado sesión.', 'info')
              navigate('/')
            }}
            className="btn-outline text-xs !py-2"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Métricas de Impacto Ciudadano Acumulado */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <div className="card-white p-4 sm:p-5 rounded-3xl text-center border border-ln">
          <p className="text-2xl sm:text-3xl font-black text-pri">{entregasEfectivas.length}</p>
          <p className="text-[11px] font-semibold text-mut mt-1">Entregas Realizadas</p>
        </div>
        <div className="card-white p-4 sm:p-5 rounded-3xl text-center border border-ln">
          <p className="text-2xl sm:text-3xl font-black text-acc">{totalKg.toFixed(1)} kg</p>
          <p className="text-[11px] font-semibold text-mut mt-1">Residuos Recuperados</p>
        </div>
        <div className="card-white p-4 sm:p-5 rounded-3xl text-center border border-ln">
          <p className="text-2xl sm:text-3xl font-black text-emerald-700">~{totalCO2.toFixed(1)} kg</p>
          <p className="text-[11px] font-semibold text-mut mt-1">CO₂ Equivalente Evitado</p>
        </div>
      </div>

      {/* Pestañas de Navegación del Perfil */}
      <div className={`flex flex-wrap bg-sf p-1.5 rounded-3xl sm:rounded-full border border-ln ${usuario.rol === 'reciclador' ? 'max-w-2xl' : 'max-w-lg'}`}>
        <button
          type="button"
          onClick={() => setSubTab('entregas')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition whitespace-nowrap ${
            subTab === 'entregas' ? 'bg-white text-ink shadow-sm' : 'text-mut hover:text-ink'
          }`}
        >
          Historial de Entregas
        </button>
        {usuario.rol === 'reciclador' && (
          <button
            type="button"
            onClick={() => setSubTab('red')}
            className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition whitespace-nowrap ${
              subTab === 'red' ? 'bg-white text-ink shadow-sm' : 'text-mut hover:text-ink'
            }`}
          >
            Entregas en la Red
          </button>
        )}
        <button
          type="button"
          onClick={() => setSubTab('nueva_entrega')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition whitespace-nowrap ${
            subTab === 'nueva_entrega' ? 'bg-white text-ink shadow-sm' : 'text-mut hover:text-ink'
          }`}
        >
          + Nueva Entrega
        </button>
        <button
          type="button"
          onClick={() => setSubTab('proponer')}
          className={`flex-1 py-2 px-3 rounded-full text-xs font-bold transition whitespace-nowrap ${
            subTab === 'proponer' ? 'bg-white text-ink shadow-sm' : 'text-mut hover:text-ink'
          }`}
        >
          Proponer Punto
        </button>
      </div>

      {/* Pestaña 1: Historial de Entregas */}
      {subTab === 'entregas' && (
        <div className="card-white p-6 rounded-3xl border border-ln space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-ink">
              Tus Entregas Registradas
            </h2>
            <button
              onClick={() => setSubTab('nueva_entrega')}
              className="text-xs font-bold text-acc hover:underline"
            >
              + Registrar otra entrega
            </button>
          </div>

          {entregas.length > 0 ? (
            <div className="divide-y divide-ln/70">
              {entregas.map((e) => {
                const estadoInfo = ESTADOS_ENTREGA[e.estado] || {
                  label: e.estado || 'Registrada',
                  clase: 'text-emerald-800 bg-emerald-100'
                }
                return (
                  <div key={e.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <MaterialTag tipo={e.material} small />
                        <span className="font-extrabold text-sm text-ink">{e.kg} kg</span>
                      </div>
                      <p className="text-xs text-mut flex items-center gap-1">
                        <IconPin className="w-3.5 h-3.5 text-acc" />
                        <span>{e.puntoNombre}</span>
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <span className="text-[11px] text-mut block font-medium">{e.fecha}</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${estadoInfo.clase}`}>
                        <IconCheck className="w-3 h-3" />
                        <span>{estadoInfo.label}</span>
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-mut space-y-2">
              <p>Aún no has registrado entregas de residuos reciclables.</p>
              <button onClick={() => setSubTab('nueva_entrega')} className="btn text-xs">
                Registrar primera entrega
              </button>
            </div>
          )}
        </div>
      )}

      {/* Pestaña operativa para Reciclador: Entregas en la Red */}
      {subTab === 'red' && usuario.rol === 'reciclador' && (
        <div className="card-white p-6 rounded-3xl border border-ln space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-ink">
                Entregas Recientes en la Red
              </h2>
              <p className="text-xs text-mut mt-0.5">
                Seguimiento operativo de entregas en centros de acopio (vista agregada sin datos personales).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
              <div className="inline-flex bg-sf p-1 rounded-full border border-ln">
                <button
                  type="button"
                  onClick={() => {
                    setSoloMiZona(false)
                    setFiltroFechaRed('todas')
                    setPaginaRed(1)
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                    !soloMiZona ? 'bg-white text-ink shadow-xs' : 'text-mut hover:text-ink'
                  }`}
                >
                  Todas las zonas ({entregasRedLista.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSoloMiZona(true)
                    setFiltroFechaRed('todas')
                    setPaginaRed(1)
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                    soloMiZona ? 'bg-white text-ink shadow-xs' : 'text-mut hover:text-ink'
                  }`}
                >
                  Mi zona ({usuario.zona || 'Huancayo'})
                </button>
              </div>

              {fechasRed.length > 0 && (
                <select
                  aria-label="Filtrar entregas de la red por fecha"
                  value={filtroFechaRed}
                  onChange={(ev) => {
                    setFiltroFechaRed(ev.target.value)
                    setPaginaRed(1)
                  }}
                  className="px-3 py-1.5 rounded-full bg-sf border border-ln text-[11px] font-bold text-ink focus:outline-none focus:ring-2 focus:ring-pri/30"
                >
                  <option value="todas">Todas las fechas ({fechasRed.length} días)</option>
                  {fechasRed.map((f) => (
                    <option key={f} value={f}>
                      {f} ({conteoFechasRed[f]})
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {entregasRed?.resumen && (
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-sf/50 border border-ln text-center">
                <p className="text-lg sm:text-xl font-black text-pri">
                  {entregasRed.resumen.totalEntregas}
                </p>
                <p className="text-[10px] font-semibold text-mut mt-0.5">Entregas efectivas</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-sf/50 border border-ln text-center">
                <p className="text-lg sm:text-xl font-black text-acc">
                  {Number(entregasRed.resumen.totalKg || 0).toFixed(1)} kg
                </p>
                <p className="text-[10px] font-semibold text-mut mt-0.5">Material en la red</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-sf/50 border border-ln text-center">
                <p className="text-lg sm:text-xl font-black text-emerald-700">
                  ~{Number(entregasRed.resumen.totalCo2 || 0).toFixed(1)} kg
                </p>
                <p className="text-[10px] font-semibold text-mut mt-0.5">CO₂ evitado</p>
              </div>
            </div>
          )}

          {entregasRedFiltradas.length > 0 ? (
            <>
              <div className="divide-y divide-ln/70">
                {entregasRedPaginadas.map((e) => {
                  const estadoInfo = ESTADOS_ENTREGA[e.estado] || {
                    label: e.estado || 'Registrada',
                    clase: 'text-emerald-800 bg-emerald-100'
                  }
                  return (
                    <div key={e.id} className="py-3.5 flex items-center justify-between gap-3">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <MaterialTag tipo={e.material} small />
                          <span className="font-extrabold text-sm text-ink">{e.kg} kg</span>
                          {e.zona && (
                            <span className="text-[10px] font-semibold text-mut bg-sf px-2 py-0.5 rounded-full">
                              {e.zona}
                            </span>
                          )}
                        </div>
                        <Link
                          to={`/punto/${e.puntoId}`}
                          className="text-xs text-mut hover:text-acc hover:underline flex items-center gap-1 truncate"
                        >
                          <IconPin className="w-3.5 h-3.5 text-acc shrink-0" />
                          <span className="truncate">{e.puntoNombre}</span>
                        </Link>
                      </div>

                      <div className="text-right space-y-1 shrink-0">
                        <span className="text-[11px] text-mut block font-medium">{e.fecha}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full ${estadoInfo.clase}`}>
                          <IconCheck className="w-3 h-3" />
                          <span>{estadoInfo.label}</span>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="pt-3 border-t border-ln/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-mut font-medium">
                  Mostrando {inicioRed + 1}–{Math.min(inicioRed + POR_PAGINA_RED, entregasRedFiltradas.length)} de {entregasRedFiltradas.length} entregas · Página {paginaActualRed} de {totalPaginasRed}
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    disabled={paginaActualRed <= 1}
                    onClick={() => setPaginaRed((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-full bg-sf border border-ln font-bold text-ink hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    disabled={paginaActualRed >= totalPaginasRed}
                    onClick={() => setPaginaRed((p) => Math.min(totalPaginasRed, p + 1))}
                    className="px-3 py-1.5 rounded-full bg-sf border border-ln font-bold text-ink hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-xs text-mut">
              No hay entregas recientes registradas para el filtro seleccionado.
            </div>
          )}
        </div>
      )}

      {/* Pestaña 2: Formulario Nueva Entrega */}
      {subTab === 'nueva_entrega' && (
        <div className="card-white p-6 sm:p-8 rounded-3xl border border-ln space-y-5 max-w-2xl">
          <div>
            <h2 className="text-lg font-extrabold text-ink">Registrar Entrega de Residuos</h2>
            <p className="text-xs text-mut mt-0.5">
              Añade las cantidades entregadas en centros de acopio para actualizar tus métricas.
            </p>
          </div>

          <form onSubmit={handleGuardarEntrega} className="space-y-4">
            <Campo label="Material entregado" required>
              <select
                value={entMaterial}
                onChange={(e) => setEntMaterial(e.target.value)}
                className="inp font-medium text-xs sm:text-sm"
              >
                {Object.entries(MATERIALES).map(([id, m]) => (
                  <option key={id} value={id}>
                    {m.nombre}
                  </option>
                ))}
              </select>
            </Campo>

            <div className="grid sm:grid-cols-2 gap-3">
              <Campo label="Cantidad aproximada (kg)" required>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={entKg}
                  onChange={(e) => setEntKg(e.target.value)}
                  placeholder="3.5"
                  className="inp text-xs sm:text-sm font-medium"
                  required
                />
              </Campo>

              <Campo label="Fecha de la entrega" required>
                <input
                  type="date"
                  value={entFecha}
                  onChange={(e) => setEntFecha(e.target.value)}
                  className="inp text-xs sm:text-sm font-medium"
                  required
                />
              </Campo>
            </div>

            <Campo label="Punto de acopio donde se entregó" required>
              <select
                value={entPuntoId}
                onChange={(e) => setEntPuntoId(e.target.value)}
                className="inp font-medium text-xs sm:text-sm"
              >
                {puntos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.zona})
                  </option>
                ))}
              </select>
            </Campo>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setSubTab('entregas')}
                className="btn-outline flex-1 text-xs"
              >
                Cancelar
              </button>
              <button type="submit" className="btn flex-1 text-xs font-bold">
                Guardar en Mi Historial
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pestaña 3: Proponer Nuevo Punto */}
      {subTab === 'proponer' && (
        <div className="card-white p-6 sm:p-8 rounded-3xl border border-ln space-y-5 max-w-2xl">
          <div>
            <h2 className="text-lg font-extrabold text-ink">Proponer Nuevo Punto de Acopio</h2>
            <p className="text-xs text-mut mt-0.5">
              Si conoces un centro o asociación de recicladores que no esté registrado, envía sus datos para verificarlo en campo.
            </p>
          </div>

          <form onSubmit={handleGuardarPropuesta} className="space-y-4">
            <Campo label="Nombre del punto o asociación" required>
              <input
                type="text"
                value={propNombre}
                onChange={(e) => setPropNombre(e.target.value)}
                placeholder="Ej: Acopio Los Amigos del Mantaro"
                className="inp text-xs sm:text-sm"
                required
              />
            </Campo>

            <div className="grid sm:grid-cols-2 gap-3">
              <Campo label="Distrito / Zona" required>
                <select
                  value={propZona}
                  onChange={(e) => setPropZona(e.target.value)}
                  className="inp text-xs sm:text-sm font-medium"
                >
                  <option value="El Tambo">El Tambo</option>
                  <option value="Huancayo Centro">Huancayo Centro</option>
                  <option value="Chilca">Chilca</option>
                  <option value="San Carlos">San Carlos</option>
                  <option value="Otro sector">Otro sector</option>
                </select>
              </Campo>

              <Campo label="Tipo de establecimiento" required>
                <select
                  value={propTipo}
                  onChange={(e) => setPropTipo(e.target.value)}
                  className="inp text-xs sm:text-sm font-medium"
                >
                  <option value="Centro de Acopio Vecinal">Centro de Acopio Vecinal</option>
                  <option value="Asociación Formalizada">Asociación Formalizada</option>
                  <option value="Punto Limpio Municipal">Punto Limpio Municipal</option>
                  <option value="Módulo Educativo">Módulo Educativo</option>
                </select>
              </Campo>
            </div>

            <Campo label="Dirección o referencia exacta" required>
              <input
                type="text"
                value={propDireccion}
                onChange={(e) => setPropDireccion(e.target.value)}
                placeholder="Av. Mariscal Castilla c/ Jr. Libertad N° 120"
                className="inp text-xs sm:text-sm"
                required
              />
            </Campo>

            <Campo label="Referencia para ubicarlo">
              <input
                type="text"
                value={propReferencia}
                onChange={(e) => setPropReferencia(e.target.value)}
                placeholder="Frente a la posta médica / A 1 cuadra del mercado"
                className="inp text-xs sm:text-sm"
              />
            </Campo>

            {/* Materiales que recibe */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-ink uppercase tracking-wide">
                Materiales que recibe (selecciona al menos uno)
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                {Object.entries(MATERIALES).map(([id, m]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleMaterialPropuesta(id)}
                    className={`chip ${
                      propMateriales.includes(id) ? 'chip-active' : 'bg-white'
                    }`}
                  >
                    <span>{m.nombre}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <Campo label="Horario de atención">
                <input
                  type="text"
                  value={propHorario}
                  onChange={(e) => setPropHorario(e.target.value)}
                  className="inp text-xs sm:text-sm"
                />
              </Campo>

              <Campo label="Teléfono de contacto (opcional)">
                <input
                  type="tel"
                  value={propTelefono}
                  onChange={(e) => setPropTelefono(e.target.value)}
                  placeholder="964 000 000"
                  className="inp text-xs sm:text-sm"
                />
              </Campo>
            </div>

            <div className="p-3.5 rounded-2xl bg-sf/60 border border-ln text-xs text-mut">
              La propuesta se registrará con estado <b>"En Verificación"</b> para revisión antes de ser marcada como verificada en el mapa.
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setSubTab('entregas')}
                className="btn-outline flex-1 text-xs"
              >
                Cancelar
              </button>
              <button type="submit" className="btn flex-1 text-xs font-bold">
                Enviar Propuesta
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
