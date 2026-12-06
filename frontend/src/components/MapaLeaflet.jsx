import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { COLOR_PIN, ESTADOS } from '../data/materiales'
import { CENTRO_HUANCAYO } from '../data/puntos'

export default function MapaLeaflet({
  puntos,
  selId,
  onSelect,
  altura = 'h-[440px]',
  centro,
  zoom = 14
}) {
  const el = useRef(null)
  const mapa = useRef(null)
  const capaPuntos = useRef(null)
  const capaUsuario = useRef(null)

  // Inicializar mapa Leaflet
  useEffect(() => {
    if (!el.current || mapa.current) return

    mapa.current = L.map(el.current, {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView(CENTRO_HUANCAYO, zoom)

    // Capa de teselas OpenStreetMap con estilo limpio
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · EcoRed Huancayo'
    }).addTo(mapa.current)

    capaPuntos.current = L.layerGroup().addTo(mapa.current)
    capaUsuario.current = L.layerGroup().addTo(mapa.current)

    // Forzar reajuste de tamaño de contenedor
    const timeout = setTimeout(() => {
      mapa.current?.invalidateSize()
    }, 250)

    return () => {
      clearTimeout(timeout)
      mapa.current?.remove()
      mapa.current = null
    }
  }, [])

  // Actualizar marcadores de puntos
  useEffect(() => {
    if (!mapa.current || !capaPuntos.current) return

    capaPuntos.current.clearLayers()

    puntos.forEach((p) => {
      const esSeleccionado = p.id === selId
      const color = COLOR_PIN[p.estado] || '#2C5E1A'
      const estadoInfo = ESTADOS[p.estado] || ESTADOS.pen

      // Marcador SVG personalizado para evitar emojis y parecer profesional
      const htmlPin = `
        <div class="custom-map-pin ${esSeleccionado ? 'is-active' : ''}" style="background-color: ${color}; width: ${esSeleccionado ? 32 : 24}px; height: ${esSeleccionado ? 32 : 24}px;">
          <svg style="width: ${esSeleccionado ? 18 : 13}px; height: ${esSeleccionado ? 18 : 13}px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          </svg>
        </div>
      `

      const icon = L.divIcon({
        className: 'leaflet-custom-div-icon',
        html: htmlPin,
        iconSize: [esSeleccionado ? 32 : 24, esSeleccionado ? 32 : 24],
        iconAnchor: [esSeleccionado ? 16 : 12, esSeleccionado ? 16 : 12],
        popupAnchor: [0, esSeleccionado ? -18 : -14]
      })

      const marker = L.marker([p.lat, p.lng], {
        icon,
        title: p.nombre
      })

      marker.on('click', () => {
        onSelect?.(p)
      })

      // Popup informativo sobrio
      marker.bindPopup(`
        <div style="font-family: inherit; font-size: 12px; min-width: 170px; padding: 2px;">
          <div style="font-weight: 800; color: #17240E; font-size: 13px; line-height: 1.2; margin-bottom: 4px;">
            ${p.nombre}
          </div>
          <div style="color: #546545; margin-bottom: 6px;">
            ${p.direccion} (${p.zona})
          </div>
          <div style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: 700; background: ${color}20; color: ${color}; border: 1px solid ${color}40;">
            ${estadoInfo.label}
          </div>
        </div>
      `)

      marker.addTo(capaPuntos.current)
    })
  }, [puntos, selId, onSelect])

  // Centrar al punto seleccionado
  useEffect(() => {
    if (!mapa.current) return
    const p = puntos.find((x) => x.id === selId)
    if (p) {
      mapa.current.flyTo([p.lat, p.lng], 16, {
        duration: 0.8,
        easeLinearity: 0.25
      })
    }
  }, [selId, puntos])

  // Centrar en ubicación del usuario
  useEffect(() => {
    if (!mapa.current || !capaUsuario.current) return
    if (centro) {
      capaUsuario.current.clearLayers()

      const userIcon = L.divIcon({
        className: 'leaflet-user-div-icon',
        html: `
          <div style="width: 18px; height: 18px; border-radius: 9999px; background: #2563EB; border: 3px solid #FFFFFF; box-shadow: 0 0 0 5px rgba(37,99,235,0.25);"></div>
        `,
        iconSize: [18, 18],
        iconAnchor: [9, 9]
      })

      L.marker(centro, { icon: userIcon, title: 'Tu ubicación aproximada' }).addTo(
        capaUsuario.current
      )

      mapa.current.flyTo(centro, 15, { duration: 0.8 })
    }
  }, [centro])

  return (
    <div
      ref={el}
      className={`${altura} w-full rounded-3xl overflow-hidden border border-ln shadow-soft relative z-0`}
      role="region"
      aria-label="Mapa interactivo de puntos de acopio en Huancayo"
    />
  )
}
