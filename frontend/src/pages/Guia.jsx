import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MATERIALES, METODOLOGIA_CO2 } from '../data/materiales'
import { useApp } from '../context/AppContext'
import { MaterialIcono } from '../components/Ui'
import {
  IconBuscar,
  IconCheck,
  IconAlerta,
  IconFlechaDerecha,
  IconPin,
  IconHoja
} from '../components/Icons'

export default function Guia() {
  const [materialActivo, setMaterialActivo] = useState('pet')
  const [terminoBusqueda, setTerminoBusqueda] = useState('')
  const navigate = useNavigate()
  const { puntos } = useApp()

  const matInfo = MATERIALES[materialActivo] || MATERIALES.pet

  // Buscador interactivo "¿Dónde llevo...?"
  const resultadoBusqueda = useMemo(() => {
    const q = terminoBusqueda.trim().toLowerCase()
    if (!q) return null

    for (const [key, val] of Object.entries(MATERIALES)) {
      if (
        val.nombre.toLowerCase().includes(q) ||
        val.subtitulo.toLowerCase().includes(q) ||
        val.si.toLowerCase().includes(q) ||
        val.ejemplosBusqueda.some((ex) => ex.includes(q) || q.includes(ex))
      ) {
        const puntosCompatibles = puntos.filter(
          (p) => p.estado !== 'off' && p.materiales.includes(key)
        )
        return {
          key,
          material: val,
          puntosCount: puntosCompatibles.length
        }
      }
    }
    return 'sin_resultado'
  }, [terminoBusqueda, puntos])

  const puntosParaActivo = puntos.filter(
    (p) => p.estado !== 'off' && p.materiales.includes(materialActivo)
  ).length

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Cabecera */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-mut">
          Educación y Segregación
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-ink tracking-tight">
          Guía de Separación de Residuos
        </h1>
        <p className="text-xs sm:text-sm text-mut max-w-2xl leading-relaxed">
          Aprende cómo preparar tus residuos reciclables antes de entregarlos. Un lote limpio y bien clasificado garantiza que los recicladores y acopiadores de Huancayo puedan comercializarlo formalmente.
        </p>
      </div>

      {/* Buscador Rápido "¿Dónde llevo...?" */}
      <div className="card-white p-5 sm:p-6 rounded-3xl border border-ln shadow-soft space-y-4">
        <label htmlFor="buscador-guia" className="block text-sm font-extrabold text-ink">
          ¿No estás seguro de si un objeto se puede reciclar?
        </label>
        <div className="relative">
          <IconBuscar className="w-5 h-5 text-mut absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            id="buscador-guia"
            type="text"
            value={terminoBusqueda}
            onChange={(e) => setTerminoBusqueda(e.target.value)}
            placeholder="Escribe el objeto (ej. frasco de café, caja de cartón, lata de atún, shampoo)..."
            className="inp !pl-12 !py-3 text-sm font-medium"
          />
        </div>

        {/* Respuesta interactiva inmediata */}
        {resultadoBusqueda && resultadoBusqueda !== 'sin_resultado' && (
          <div className="p-4 rounded-2xl bg-sf/80 border border-ln flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-200">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-acc" />
                <span className="text-xs font-bold text-ink">
                  Se clasifica como: <b>{resultadoBusqueda.material.nombre}</b>
                </span>
              </div>
              <p className="text-xs text-mut">
                {resultadoBusqueda.puntosCount} centros de acopio en Huancayo aceptan este material.
              </p>
            </div>
            <button
              onClick={() => navigate(`/mapa?mat=${resultadoBusqueda.key}`)}
              className="btn text-xs !py-2 shrink-0"
            >
              <span>Ver puntos en el mapa</span>
              <IconFlechaDerecha className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {resultadoBusqueda === 'sin_resultado' && (
          <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/60 text-xs text-amber-900 flex items-start gap-2.5">
            <IconAlerta className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Material no encontrado en el catálogo común.</p>
              <p className="text-[11px] text-amber-800/80 mt-0.5">
                Verifica si es un residuo orgánico o no aprovechable. También puedes seleccionar manualmente una categoría abajo.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Selector de Materiales (Pestañas con SVGs) */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {Object.entries(MATERIALES).map(([id, m]) => (
            <button
              key={id}
              onClick={() => setMaterialActivo(id)}
              className={`chip py-2.5 px-4 text-xs font-bold shrink-0 transition-all ${
                materialActivo === id
                  ? '!bg-pri !text-prt shadow-sm scale-102'
                  : 'bg-white text-ink hover:bg-sf'
              }`}
            >
              <MaterialIcono tipo={id} className="w-4 h-4" />
              <span>{m.nombre}</span>
            </button>
          ))}
        </div>

        {/* Ficha Detallada del Material Seleccionado */}
        <div className="card-white p-6 sm:p-8 rounded-3xl border border-ln shadow-soft space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-ln">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-sf border border-ln flex items-center justify-center text-pri">
                <MaterialIcono tipo={materialActivo} className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-ink">
                  {matInfo.nombre}
                </h2>
                <p className="text-xs text-mut mt-0.5">{matInfo.subtitulo}</p>
              </div>
            </div>

            <div className="bg-[#FAFDF7] border border-ln/80 px-3.5 py-2 rounded-2xl shrink-0">
              <span className="text-[10px] font-bold text-mut uppercase block">
                Factor de mitigación:
              </span>
              <span className="text-xs font-black text-acc">
                ~{matInfo.co2Factor} kg CO₂ evitado por kg reciclado
              </span>
            </div>
          </div>

          {/* Tres Columnas Estructuradas */}
          <div className="grid md:grid-cols-3 gap-5">
            <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/60 space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-800 font-extrabold text-xs uppercase tracking-wide">
                <IconCheck className="w-4 h-4 text-emerald-600" />
                <span>¿Qué SÍ se recibe?</span>
              </div>
              <p className="text-xs text-emerald-950/90 leading-relaxed font-medium">
                {matInfo.si}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200/60 space-y-2">
              <div className="flex items-center gap-1.5 text-rose-800 font-extrabold text-xs uppercase tracking-wide">
                <IconAlerta className="w-4 h-4 text-rose-600" />
                <span>¿Qué NO se recibe?</span>
              </div>
              <p className="text-xs text-rose-950/90 leading-relaxed font-medium">
                {matInfo.no}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-sf/60 border border-ln space-y-2">
              <div className="flex items-center gap-1.5 text-ink font-extrabold text-xs uppercase tracking-wide">
                <IconHoja className="w-4 h-4 text-acc" />
                <span>¿Cómo prepararlo?</span>
              </div>
              <p className="text-xs text-ink/90 leading-relaxed font-medium">
                {matInfo.prep}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-ln flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-mut">
              Hay <b>{puntosParaActivo}</b> puntos de acopio en Huancayo que reciben {matInfo.nombre.toLowerCase()}.
            </p>
            <button
              onClick={() => navigate(`/mapa?mat=${materialActivo}`)}
              className="btn text-xs !py-2.5"
            >
              <IconPin className="w-4 h-4 text-lime" />
              <span>Ver puntos de {matInfo.nombre} en el mapa</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ficha metodológica de factores de mitigación CO₂ (FCE-B04) */}
      <section className="card-white p-5 sm:p-6 rounded-3xl border border-ln space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-sm sm:text-base font-black text-ink">
            Ficha Metodológica de Mitigación de CO₂ Equivalente
          </h2>
          <span className="text-[11px] font-semibold text-mut">
            Revisión: {METODOLOGIA_CO2.actualizacion}
          </span>
        </div>
        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-sf/60 border border-ln/80">
            <span className="text-[10px] font-bold uppercase text-mut block mb-1">Fuente técnica</span>
            <p className="text-ink font-medium">{METODOLOGIA_CO2.fuente}</p>
          </div>
          <div className="p-3 rounded-2xl bg-sf/60 border border-ln/80">
            <span className="text-[10px] font-bold uppercase text-mut block mb-1">Unidad</span>
            <p className="text-ink font-medium">{METODOLOGIA_CO2.unidad}</p>
          </div>
          <div className="p-3 rounded-2xl bg-sf/60 border border-ln/80">
            <span className="text-[10px] font-bold uppercase text-mut block mb-1">Alcance</span>
            <p className="text-ink font-medium">{METODOLOGIA_CO2.alcance}</p>
          </div>
        </div>
        <p className="text-[11px] text-mut leading-relaxed">{METODOLOGIA_CO2.nota}</p>
      </section>
    </div>
  )
}
