import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { PUNTOS_DEMO, REPORTES_DEMO } from '../data/puntos'
import { api } from '../services/api'

const API_ACTIVA = Boolean(import.meta.env.VITE_API_URL)

const Ctx = createContext(null)
export const useApp = () => {
  const c = useContext(Ctx)
  if (!c) throw new Error('useApp debe usarse dentro de un AppProvider')
  return c
}

const DIAS_VIGENCIA_VERIFICACION = 30

function fechaHoyPE() {
  const ahora = new Date()
  const dd = String(ahora.getDate()).padStart(2, '0')
  const mm = String(ahora.getMonth() + 1).padStart(2, '0')
  const yyyy = ahora.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

function parseFechaPE(valor) {
  if (typeof valor !== 'string') return null
  const match = valor.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null
  const [, dd, mm, yyyy] = match
  const fecha = new Date(Number(yyyy), Number(mm) - 1, Number(dd))
  return Number.isNaN(fecha.getTime()) ? null : fecha
}

// FCE-B02: Si un punto "ver" supera 30 días sin reinspección, se degrada automáticamente a "pen"
export function aplicarDegradacionVencidos(listaPuntos) {
  const ahora = new Date()
  const msPorDia = 1000 * 60 * 60 * 24

  return listaPuntos.map((p) => {
    if (p.estado !== 'ver') return p
    const fechaVerif = parseFechaPE(p.verificado)
    if (!fechaVerif) return p
    const diasTranscurridos = Math.floor((ahora - fechaVerif) / msPorDia)
    if (diasTranscurridos > DIAS_VIGENCIA_VERIFICACION) {
      return {
        ...p,
        estado: 'pen',
        vencidoVerificacion: true,
        verificado: `${p.verificado} (vencido >${DIAS_VIGENCIA_VERIFICACION} días)`
      }
    }
    return { ...p, vencidoVerificacion: false }
  })
}

const ENTREGAS_INICIALES = [
  {
    id: 1,
    material: 'pet',
    materialNombre: 'Plástico PET y Rígido',
    kg: 4.5,
    puntoId: 1,
    puntoNombre: 'MAR S.R.L. – Planta La Cantuta',
    fecha: '28/11/2026',
    estado: 'completada'
  },
  {
    id: 2,
    material: 'papel',
    materialNombre: 'Papel y Cartón',
    kg: 12.0,
    puntoId: 6,
    puntoNombre: 'Puntos Ecológicos UNCP – Ciudad Universitaria',
    fecha: '02/12/2026',
    estado: 'completada'
  }
]

export function AppProvider({ children }) {
  // Inicialización con persistencia en localStorage (v3 con puntos reales verificados)
  const [puntos, setPuntos] = useState(() => {
    try {
      const s = localStorage.getItem('ecored_puntos_v3')
      const base = s ? JSON.parse(s) : PUNTOS_DEMO
      return aplicarDegradacionVencidos(base)
    } catch {
      return aplicarDegradacionVencidos(PUNTOS_DEMO)
    }
  })

  const [reportes, setReportes] = useState(() => {
    try {
      const s = localStorage.getItem('ecored_reportes_v3')
      return s ? JSON.parse(s) : REPORTES_DEMO
    } catch {
      return REPORTES_DEMO
    }
  })

  const [entregas, setEntregas] = useState(() => {
    try {
      const s = localStorage.getItem('ecored_entregas_v3')
      return s ? JSON.parse(s) : ENTREGAS_INICIALES
    } catch {
      return ENTREGAS_INICIALES
    }
  })

  const [usuario, setUsuario] = useState(() => {
    try {
      const s = localStorage.getItem('ecored_usuario_v3')
      return s ? JSON.parse(s) : null
    } catch {
      return null
    }
  })

  const [aviso, setAviso] = useState(null)

  // Sincronización inicial con el backend si VITE_API_URL está configurada (con fallback a localStorage)
  useEffect(() => {
    if (!API_ACTIVA) return
    let cancelado = false
    api
      .getPuntos()
      .then((remotos) => {
        if (!cancelado && Array.isArray(remotos) && remotos.length > 0) {
          setPuntos(aplicarDegradacionVencidos(remotos))
        }
      })
      .catch(() => {
        // Fallback silencioso a datos locales en memoria/localStorage
      })
    return () => {
      cancelado = true
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem('ecored_puntos_v3', JSON.stringify(puntos))
    } catch {}
  }, [puntos])

  useEffect(() => {
    try {
      localStorage.setItem('ecored_reportes_v3', JSON.stringify(reportes))
    } catch {}
  }, [reportes])

  useEffect(() => {
    try {
      localStorage.setItem('ecored_entregas_v3', JSON.stringify(entregas))
    } catch {}
  }, [entregas])

  useEffect(() => {
    try {
      if (usuario) {
        localStorage.setItem('ecored_usuario_v3', JSON.stringify(usuario))
      } else {
        localStorage.removeItem('ecored_usuario_v3')
      }
    } catch {}
  }, [usuario])

  const notificar = useCallback((mensaje, tipo = 'info') => {
    setAviso({ mensaje, tipo })
    setTimeout(() => setAviso(null), 3200)
  }, [])

  const cambiarEstadoPunto = (id, nuevoEstado) => {
    const hoy = fechaHoyPE()
    setPuntos((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              estado: nuevoEstado,
              vencidoVerificacion: false,
              verificado: nuevoEstado === 'ver' ? hoy : p.verificado
            }
          : p
      )
    )
    if (nuevoEstado === 'ver') {
      setReportes((rs) => rs.filter((r) => r.puntoId !== id))
    }
    if (API_ACTIVA) {
      api.actualizarEstadoPunto(id, nuevoEstado).catch(() => {})
    }
    notificar(
      nuevoEstado === 'ver'
        ? 'Punto verificado y actualizado con fecha de hoy'
        : `Estado actualizado a "${nuevoEstado}"`,
      'success'
    )
  }

  const reportarPunto = (punto, motivo, detalle) => {
    const nuevoReporte = {
      id: Date.now(),
      puntoId: punto.id,
      punto: punto.nombre,
      motivo,
      detalle: detalle || 'Sin observaciones adicionales',
      fecha: fechaHoyPE(),
      reportadoPor: usuario ? usuario.nombre : 'Ciudadano anónimo'
    }
    setReportes((prev) => [nuevoReporte, ...prev])
    setPuntos((prev) =>
      prev.map((p) => (p.id === punto.id ? { ...p, estado: 'rep' } : p))
    )
    if (API_ACTIVA) {
      api.crearReporte({ puntoId: punto.id, motivo, detalle: nuevoReporte.detalle }).catch(() => {})
    }
    notificar('Reporte registrado. El equipo de soporte revisará la información.', 'warning')
  }

  const proponerPunto = (datos) => {
    const nuevo = {
      id: Date.now(),
      nombre: datos.nombre,
      tipo: datos.tipo || 'Punto Propuesto por Ciudadanía',
      zona: datos.zona || 'Huancayo Centro',
      direccion: datos.direccion,
      referencia: datos.referencia || 'Pendiente de verificación en campo',
      materiales: datos.materiales && datos.materiales.length ? datos.materiales : ['pet'],
      horario: datos.horario || 'Por confirmar con el responsable',
      telefono: datos.telefono || 'Por verificar',
      responsable: datos.responsable || (usuario ? usuario.nombre : 'Propuesta ciudadana'),
      fuentePublica: 'Propuesta ciudadana pendiente de inspección',
      estado: 'pen',
      verificado: 'Pendiente de inspección en campo',
      lat: datos.lat || -12.0651 + (Math.random() - 0.5) * 0.025,
      lng: datos.lng || -75.2049 + (Math.random() - 0.5) * 0.025,
      descripcion: datos.descripcion || 'Propuesta enviada mediante la plataforma EcoRed.',
      resenas: []
    }
    setPuntos((prev) => [nuevo, ...prev])
    if (API_ACTIVA) {
      api.crearPunto(nuevo).catch(() => {})
    }
    notificar('Punto propuesto enviado a revisión del administrador.', 'success')
  }

  const registrarEntrega = (datos) => {
    const kgNum = parseFloat(datos.kg) || 1
    const puntoNum = parseInt(datos.puntoId, 10)
    const nueva = {
      id: Date.now(),
      material: datos.material,
      materialNombre: datos.materialNombre,
      kg: kgNum,
      puntoId: puntoNum,
      puntoNombre: datos.puntoNombre,
      fecha: datos.fecha || fechaHoyPE(),
      estado: 'completada'
    }
    setEntregas((prev) => [nueva, ...prev])
    if (API_ACTIVA) {
      const fechaIso = /^\d{4}-\d{2}-\d{2}$/.test(nueva.fecha)
        ? nueva.fecha
        : new Date().toISOString().slice(0, 10)
      api
        .crearEntrega({ puntoId: puntoNum, materialId: datos.material, kg: kgNum, fecha: fechaIso })
        .catch(() => {})
    }
    notificar('Entrega registrada exitosamente en tu historial ciudadano.', 'success')
  }

  const atenderReporte = (id) => {
    setReportes((prev) => prev.filter((r) => r.id !== id))
    if (API_ACTIVA) {
      api.atenderReporte(id).catch(() => {})
    }
    notificar('Reporte atendido y cerrado por el administrador.', 'info')
  }

  const agregarResena = (puntoId, rating, comentario) => {
    const nuevaResena = {
      usuario: usuario ? usuario.nombre : 'Ciudadano',
      rating,
      comentario,
      fecha: fechaHoyPE()
    }
    setPuntos((prev) =>
      prev.map((p) =>
        p.id === puntoId
          ? { ...p, resenas: [nuevaResena, ...(p.resenas || [])] }
          : p
      )
    )
    if (API_ACTIVA) {
      api.crearResena(puntoId, { rating, comentario }).catch(() => {})
    }
    notificar('Tu valoración fue registrada en la ficha del punto.', 'success')
  }

  const resetearDatosDemo = () => {
    setPuntos(aplicarDegradacionVencidos(PUNTOS_DEMO))
    setReportes(REPORTES_DEMO)
    setEntregas(ENTREGAS_INICIALES)
    localStorage.removeItem('ecored_puntos_v3')
    localStorage.removeItem('ecored_reportes_v3')
    localStorage.removeItem('ecored_entregas_v3')
    notificar('Datos de demostración restaurados a valores iniciales.', 'info')
  }

  return (
    <Ctx.Provider
      value={{
        puntos,
        reportes,
        entregas,
        usuario,
        setUsuario,
        aviso,
        notificar,
        cambiarEstadoPunto,
        reportarPunto,
        proponerPunto,
        registrarEntrega,
        atenderReporte,
        agregarResena,
        resetearDatosDemo
      }}
    >
      {children}
    </Ctx.Provider>
  )
}
