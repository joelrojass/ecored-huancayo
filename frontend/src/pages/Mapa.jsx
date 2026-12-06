import { useMemo, useState, useCallback, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { MATERIALES } from '../data/materiales'
import { useApp } from '../context/AppContext'
import MapaLeaflet from '../components/MapaLeaflet'
import PuntoCard from '../components/PuntoCard'
import { MaterialIcono } from '../components/Ui'
import {
  IconBuscar,
  IconPin,
  IconBrujula,
  IconFiltro,
  IconCheck,
  IconAlerta,
  IconInfo
} from '../components/Icons'

const ZONAS = ['Todas las zonas', 'Huancayo Centro', 'El Tambo', 'Chilca', 'San Carlos']

export default function Mapa() {
  const { puntos, notificar } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const matParam = searchParams.get('mat') || ''
  const qParam = searchParams.get('q') || ''
  const zonaParam = searchParams.get('zona') || ''

  const [seleccionado, setSeleccionado] = useState(puntos[0]?.id || 1)
  const [centroUsuario, setCentroUsuario] = useState(null)
  const [vistaMovil, setVistaMovil] = useState('ambos') // 'mapa' | 'lista' | 'ambos'

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) {
      next.set(key, value)
    } else {
      next.delete(key)
    }
    setSearchParams(next)
  }

  // Filtrado reactivo de puntos
  const puntosFiltrados = useMemo(() => {
    return puntos.filter((p) => {
      if (p.estado === 'off') return false

      // Filtro por material
      if (matParam && !p.materiales.includes(matParam)) return false

      // Filtro por zona
      if (zonaParam && zonaParam !== 'Todas las zonas' && p.zona !== zonaParam) return false

      // Filtro por texto libre
      if (qParam) {
        const busqueda = qParam.toLowerCase()
        const textoCompleto = `${p.nombre} ${p.zona} ${p.direccion} ${p.materiales
          .map((m) => MATERIALES[m]?.nombre || m)
          .join(' ')}`.toLowerCase()
        if (!textoCompleto.includes(busqueda)) return false
      }

      return true
    })
  }, [puntos, matParam, zonaParam, qParam])

  // Georreferenciación "Cerca de mí"
  const handleCercaDeMi = () => {
    if (!navigator.geolocation) {
      notificar('Tu navegador no soporta geolocalización.', 'warning')
      return
    }

    notificar('Detectando tu ubicación en Huancayo...', 'info')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCentroUsuario([pos.coords.latitude, pos.coords.longitude])
        notificar('Mapa centrado en tu posición actual.', 'success')
      },
      (err) => {
        // Fallback al centro de Huancayo si deniega permisos
        setCentroUsuario([-12.0651, -75.2049])
        notificar(
          'Permiso de ubicación denegado. Se muestra el centro de Huancayo.',
          'info'
        )
      },
      { timeout: 7000 }
    )
  }

  const handleSelectPunto = useCallback((punto) => {
    setSeleccionado(punto.id)
  }, [])

  const handleVerDetalle = (punto) => {
    navigate(`/punto/${punto.id}`)
  }

  return (
    <div className="space-y-4">
      {/* Barra de Filtros y Control */}
      <div className="card p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-ink tracking-tight flex items-center gap-2">
              <IconPin className="w-6 h-6 text-acc" />
              <span>Puntos de Acopio en Huancayo</span>
            </h1>
            <p className="text-xs text-mut mt-0.5">
              Mostrando <b>{puntosFiltrados.length}</b> de {puntos.length} centros de recolección registrados en Huancayo.
            </p>
          </div>

          {/* Selector de Vista en Pantallas Pequeñas */}
          <div className="flex lg:hidden items-center bg-sf p-1 rounded-full border border-ln self-start">
            <button
              type="button"
              onClick={() => setVistaMovil('ambos')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                vistaMovil === 'ambos' ? 'bg-white text-ink shadow-sm' : 'text-mut'
              }`}
            >
              Dividido
            </button>
            <button
              type="button"
              onClick={() => setVistaMovil('mapa')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                vistaMovil === 'mapa' ? 'bg-white text-ink shadow-sm' : 'text-mut'
              }`}
            >
              Solo Mapa
            </button>
            <button
              type="button"
              onClick={() => setVistaMovil('lista')}
              className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                vistaMovil === 'lista' ? 'bg-white text-ink shadow-sm' : 'text-mut'
              }`}
            >
              Solo Lista
            </button>
          </div>
        </div>

        {/* Inputs de Búsqueda y Selector de Zona */}
        <div className="grid sm:grid-cols-12 gap-2.5 pt-1">
          <div className="sm:col-span-7 relative">
            <IconBuscar className="w-4 h-4 text-mut absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={qParam}
              onChange={(e) => updateParam('q', e.target.value)}
              placeholder="Buscar por nombre, calle o material..."
              className="inp !pl-10 text-xs sm:text-sm"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={zonaParam || 'Todas las zonas'}
              onChange={(e) => updateParam('zona', e.target.value === 'Todas las zonas' ? '' : e.target.value)}
              className="inp text-xs sm:text-sm font-medium"
            >
              {ZONAS.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="button"
              onClick={handleCercaDeMi}
              className="btn-outline w-full !py-2.5 text-xs flex items-center justify-center gap-1.5"
              title="Centrar mapa en mi ubicación"
            >
              <IconBrujula className="w-4 h-4 text-acc" />
              <span>Cerca de mí</span>
            </button>
          </div>
        </div>

        {/* Chips de Materiales con SVGs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
          <button
            type="button"
            onClick={() => updateParam('mat', '')}
            className={`chip shrink-0 ${!matParam ? 'chip-active' : ''}`}
          >
            <span>Todos los materiales</span>
          </button>
          {Object.entries(MATERIALES).map(([id, m]) => (
            <button
              key={id}
              type="button"
              onClick={() => updateParam('mat', matParam === id ? '' : id)}
              className={`chip shrink-0 ${matParam === id ? 'chip-active' : ''}`}
            >
              <MaterialIcono tipo={id} className="w-3.5 h-3.5" />
              <span>{m.nombre}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Disposición Principal (2 Columnas en Desktop) */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Columna Izquierda: Lista de Puntos */}
        <div
          className={`lg:col-span-5 space-y-3.5 max-h-[720px] overflow-y-auto pr-1 ${
            vistaMovil === 'mapa' ? 'hidden lg:block' : 'block'
          }`}
        >
          {puntosFiltrados.length > 0 ? (
            puntosFiltrados.map((p) => (
              <PuntoCard
                key={p.id}
                p={p}
                activo={seleccionado === p.id}
                onClick={() => handleSelectPunto(p)}
                onVerDetalle={handleVerDetalle}
              />
            ))
          ) : (
            <div className="card p-8 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-sf text-mut flex items-center justify-center mx-auto">
                <IconInfo className="w-5 h-5" />
              </div>
              <h3 className="font-extrabold text-sm text-ink">No hay puntos con estos criterios</h3>
              <p className="text-xs text-mut max-w-xs mx-auto">
                Intenta quitar los filtros o ampliar la zona. ¿Conoces un punto de acopio aquí? Puedes proponerlo desde tu cuenta.
              </p>
              <button
                type="button"
                onClick={() => {
                  updateParam('mat', '')
                  updateParam('zona', '')
                  updateParam('q', '')
                }}
                className="btn-outline text-xs !py-1.5"
              >
                Limpiar filtros
              </button>
            </div>
          )}
        </div>

        {/* Columna Derecha: Mapa Leaflet */}
        <div
          className={`lg:col-span-7 space-y-2 sticky top-24 ${
            vistaMovil === 'lista' ? 'hidden lg:block' : 'block'
          }`}
        >
          <MapaLeaflet
            puntos={puntosFiltrados}
            selId={seleccionado}
            onSelect={handleSelectPunto}
            centro={centroUsuario}
            altura="h-[400px] sm:h-[500px] lg:h-[660px]"
          />

          {/* Leyenda de Verificación en Campo */}
          <div className="card p-3 bg-white/90 text-xs flex flex-wrap items-center justify-between gap-3 border border-ln">
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-ink/80">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#2C5E1A]" />
                <span>Verificado en campo</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B88718]" />
                <span>En revisión</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#B93F25]" />
                <span>Información reportada</span>
              </span>
            </div>

            <span className="text-[10px] text-mut font-semibold">
              EcoRed Huancayo · OpenStreetMap
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
