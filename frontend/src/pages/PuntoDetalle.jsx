import { useEffect, useState } from 'react'
import { useParams, useLocation, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { MATERIALES } from '../data/materiales'
import { BadgeEstado, MaterialTag, RatingStars } from '../components/Ui'
import MapaLeaflet from '../components/MapaLeaflet'
import ReporteModal from '../components/ReporteModal'
import CoordinarModal from '../components/CoordinarModal'
import {
  IconPin,
  IconClock,
  IconCalendario,
  IconUser,
  IconAlerta,
  IconCheck,
  IconFlechaDerecha
} from '../components/Icons'

export default function PuntoDetalle() {
  const { id } = useParams()
  const location = useLocation()
  const { puntos, agregarResena } = useApp()
  const [mostrarReporte, setMostrarReporte] = useState(false)
  const [mostrarCoordinar, setMostrarCoordinar] = useState(false)

  // Estado para nueva reseña
  const [nuevoRating, setNuevoRating] = useState(5)
  const [nuevoComentario, setNuevoComentario] = useState('')

  const punto = puntos.find((x) => x.id === Number(id))

  useEffect(() => {
    if (location.hash === '#valorar' && punto) {
      const el = document.getElementById('valorar')
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [location.hash, punto?.id])

  if (!punto) {
    return (
      <div className="card p-10 text-center space-y-4 max-w-md mx-auto">
        <h2 className="text-xl font-extrabold text-ink">Punto de acopio no encontrado</h2>
        <p className="text-xs text-mut">
          El centro solicitado no existe o fue retirado temporalmente de la red.
        </p>
        <Link to="/mapa" className="btn text-xs inline-flex">
          ← Volver al mapa de acopio
        </Link>
      </div>
    )
  }

  const handleEnviarResena = (e) => {
    e.preventDefault()
    if (!nuevoComentario.trim()) return
    agregarResena(punto.id, nuevoRating, nuevoComentario.trim())
    setNuevoComentario('')
  }

  return (
    <div className="space-y-6">
      {/* Navegación de Regreso */}
      <div>
        <Link
          to="/mapa"
          className="text-xs font-bold text-mut hover:text-ink transition inline-flex items-center gap-1.5"
        >
          <span>← Volver al mapa de puntos</span>
        </Link>
      </div>

      {/* Cabecera Principal de la Ficha Técnica */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Información Técnica y Acciones */}
        <div className="lg:col-span-7 space-y-5">
          <div className="card p-6 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold tracking-wider uppercase text-mut">
                  {punto.tipo} · {punto.zona}
                </span>
                <BadgeEstado estado={punto.estado} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-ink tracking-tight">
                {punto.nombre}
              </h1>
              <p className="text-xs sm:text-sm text-mut leading-relaxed">
                {punto.descripcion}
              </p>
            </div>

            {/* Cuadrícula de Metadatos del Punto */}
            <div className="grid sm:grid-cols-2 gap-3.5 pt-3 border-t border-ln">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-mut uppercase tracking-wider block">
                  Dirección exacta
                </span>
                <p className="text-xs font-semibold text-ink flex items-start gap-1.5">
                  <IconPin className="w-4 h-4 text-acc shrink-0 mt-0.5" />
                  <span>{punto.direccion}</span>
                </p>
                <p className="text-[11px] text-mut pl-5.5">Ref: {punto.referencia}</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-mut uppercase tracking-wider block">
                  Horario de recepción
                </span>
                <p className="text-xs font-semibold text-ink flex items-start gap-1.5">
                  <IconClock className="w-4 h-4 text-mut shrink-0 mt-0.5" />
                  <span>{punto.horario}</span>
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-mut uppercase tracking-wider block">
                  Responsable / Asociación
                </span>
                <p className="text-xs font-semibold text-ink flex items-start gap-1.5">
                  <IconUser className="w-4 h-4 text-mut shrink-0 mt-0.5" />
                  <span>{punto.responsable}</span>
                </p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-mut uppercase tracking-wider block">
                  Última inspección de campo
                </span>
                <p className="text-xs font-semibold text-ink flex items-start gap-1.5">
                  <IconCalendario className="w-4 h-4 text-acc shrink-0 mt-0.5" />
                  <span>{punto.verificado}</span>
                </p>
              </div>
            </div>

            {/* Botones de Acción Directa */}
            <div className="pt-3 border-t border-ln flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => setMostrarCoordinar(true)}
                className="btn flex-1 !py-3 text-xs sm:text-sm font-bold"
              >
                <span>Coordinar Entrega</span>
              </button>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${punto.lat},${punto.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline flex-1 !py-3 text-xs sm:text-sm text-center font-bold"
              >
                <span>Cómo llegar (Google Maps)</span>
              </a>

              <button
                type="button"
                onClick={() => setMostrarReporte(true)}
                className="p-3 rounded-full border border-ln hover:border-red-400 hover:text-red-700 transition flex items-center justify-center text-mut"
                title="Reportar información incorrecta o desactualizada"
              >
                <IconAlerta className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Guía de Materiales que Acepta este Punto */}
          <div className="card p-6 space-y-4">
            <h3 className="text-base font-extrabold text-ink">
              Materiales recibidos y condiciones de entrega
            </h3>
            <div className="space-y-3">
              {punto.materiales.map((matKey) => {
                const mat = MATERIALES[matKey]
                if (!mat) return null
                return (
                  <div
                    key={matKey}
                    className="p-3.5 rounded-2xl bg-sf/60 border border-ln flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <MaterialTag tipo={matKey} small />
                      </div>
                      <p className="text-xs text-ink/90 font-medium mt-1.5">
                        <b>Preparación requerida:</b> {mat.prep}
                      </p>
                    </div>
                    <Link
                      to={`/guia`}
                      className="text-[11px] font-bold text-acc hover:underline shrink-0"
                    >
                      Ver especificación completa →
                    </Link>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Reseñas y Experiencia Ciudadana */}
          <div id="valorar" className="card p-6 space-y-5 scroll-mt-24">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-ink">
                  Opiniones de la comunidad
                </h3>
                <p className="text-xs text-mut">
                  Experiencias de ciudadanos del sector sobre la atención y el pesaje.
                </p>
              </div>
              {punto.resenas && punto.resenas.length > 0 && (
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    <RatingStars
                      rating={Math.round(
                        punto.resenas.reduce((a, b) => a + b.rating, 0) /
                          punto.resenas.length
                      )}
                    />
                  </div>
                  <span className="text-[11px] text-mut font-semibold">
                    {punto.resenas.length} valoraciones
                  </span>
                </div>
              )}
            </div>

            {/* Lista de Reseñas */}
            {punto.resenas && punto.resenas.length > 0 ? (
              <div className="space-y-3">
                {punto.resenas.map((r, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-white border border-ln space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-ink">{r.usuario}</span>
                      <span className="text-[10px] text-mut">{r.fecha}</span>
                    </div>
                    <RatingStars rating={r.rating} />
                    <p className="text-xs text-mut/90 leading-relaxed">{r.comentario}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-mut italic bg-sf/40 p-4 rounded-2xl border border-ln/60">
                Aún no hay valoraciones ciudadanas para este punto. Sé el primero en compartir tu experiencia tras entregar tus residuos.
              </p>
            )}

            {/* Formulario para Dejar Reseña */}
            <form onSubmit={handleEnviarResena} className="pt-3 border-t border-ln space-y-3">
              <span className="text-xs font-bold text-ink block">
                ¿Has entregado residuos en este punto? Deja tu comentario:
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-mut">Tu calificación:</span>
                <select
                  value={nuevoRating}
                  onChange={(e) => setNuevoRating(Number(e.target.value))}
                  className="inp !w-auto !py-1 text-xs font-bold"
                >
                  <option value={5}>★★★★★ (5 - Excelente atención)</option>
                  <option value={4}>★★★★☆ (4 - Buena experiencia)</option>
                  <option value={3}>★★★☆☆ (3 - Regular)</option>
                  <option value={2}>★★☆☆☆ (2 - Con demoras)</option>
                  <option value={1}>★☆☆☆☆ (1 - Deficiente)</option>
                </select>
              </div>

              <textarea
                rows={2}
                value={nuevoComentario}
                onChange={(e) => setNuevoComentario(e.target.value)}
                placeholder="Escribe tu opinión sobre el pesaje, amabilidad y condiciones del punto..."
                className="inp text-xs resize-none"
                required
              />

              <button type="submit" className="btn text-xs !py-2">
                Publicar Valoración
              </button>
            </form>
          </div>
        </div>

        {/* Mapa Georreferenciado del Punto (Columna Derecha) */}
        <div className="lg:col-span-5 sticky top-24 space-y-3">
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-ln bg-sf/40 flex items-center justify-between">
              <span className="text-xs font-bold text-ink">Ubicación Georreferenciada</span>
              <span className="text-[11px] text-mut font-semibold">
                Lat: {punto.lat.toFixed(4)}, Lng: {punto.lng.toFixed(4)}
              </span>
            </div>
            <MapaLeaflet
              puntos={[punto]}
              selId={punto.id}
              altura="h-[360px] sm:h-[460px]"
              zoom={16}
            />
          </div>

          <div className="p-4 rounded-3xl bg-sf/60 border border-ln text-xs text-mut space-y-1">
            <p className="font-bold text-ink">Verificación y Trazabilidad:</p>
            <p>
              Los datos mostrados han sido constatados en fuentes públicas oficiales o en campo para garantizar la formalidad y transparencia del servicio. Para reportar cambios o novedades, utiliza el botón de reporte.
            </p>
            {punto.fuentePublica && (
              <p className="text-[11px] text-ink/80 pt-1 border-t border-ln/60">
                <b>Fuente de referencia:</b> {punto.fuentePublica}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Modales */}
      {mostrarReporte && (
        <ReporteModal punto={punto} onClose={() => setMostrarReporte(false)} />
      )}
      {mostrarCoordinar && (
        <CoordinarModal punto={punto} onClose={() => setMostrarCoordinar(false)} />
      )}
    </div>
  )
}
