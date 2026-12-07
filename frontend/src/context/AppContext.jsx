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

  const [usuario, setUsuarioState] = useState(() => {
    try {
      if (API_ACTIVA && !localStorage.getItem('ecored_token')) {
        localStorage.removeItem('ecored_usuario_v3')
        return null
      }
      const s = localStorage.getItem('ecored_usuario_v3')
      return s ? JSON.parse(s) : null
    } catch {
      return null
    }
  })

  const [entregas, setEntregas] = useState(() => {
    if (API_ACTIVA) return []
    try {
      const s = localStorage.getItem('ecored_entregas_v3')
      return s ? JSON.parse(s) : ENTREGAS_INICIALES
    } catch {
      return ENTREGAS_INICIALES
    }
  })

  const [aviso, setAviso] = useState(null)
  const [adminMetrics, setAdminMetrics] = useState(null)
  const [biAdmin, setBiAdmin] = useState(null)
  const [entregasAdmin, setEntregasAdmin] = useState([])
  const [entregasRed, setEntregasRed] = useState({ resumen: null, entregas: [] })
  const [usuariosAdmin, setUsuariosAdmin] = useState([])

  const notificar = useCallback((mensaje, tipo = 'info') => {
    setAviso({ mensaje, tipo })
    setTimeout(() => setAviso(null), 3200)
  }, [])

  const setUsuario = useCallback((nuevoUsuario) => {
    setUsuarioState(nuevoUsuario)
    if (!nuevoUsuario) {
      try {
        localStorage.removeItem('ecored_token')
        localStorage.removeItem('ecored_usuario_v3')
        localStorage.removeItem('ecored_entregas_v3')
      } catch {}
      setEntregas(API_ACTIVA ? [] : ENTREGAS_INICIALES)
      setAdminMetrics(null)
      setBiAdmin(null)
      setEntregasAdmin([])
      setEntregasRed({ resumen: null, entregas: [] })
      setUsuariosAdmin([])
    }
  }, [])

  const sincronizarVistasRol = useCallback(
    async (rol, { silenciarErrores = false, estaCancelado = () => false } = {}) => {
      if (!API_ACTIVA) return
      const tareas = []
      if (rol === 'admin') {
        tareas.push(
          api
            .getReportes()
            .then((reps) => {
              if (!estaCancelado() && Array.isArray(reps)) {
                setReportes(reps)
              }
            })
            .catch(() => {
              if (!estaCancelado() && !silenciarErrores) {
                notificar('No se pudieron cargar los reportes pendientes.', 'warning')
              }
            }),
          api
            .getMetricasAdmin()
            .then((metrics) => {
              if (!estaCancelado() && metrics) {
                setAdminMetrics(metrics)
              }
            })
            .catch(() => {}),
          api
            .getBiAdmin()
            .then((bi) => {
              if (!estaCancelado() && bi) {
                setBiAdmin(bi)
              }
            })
            .catch(() => {}),
          api
            .getEntregasAdmin(200)
            .then((lista) => {
              if (!estaCancelado() && Array.isArray(lista)) {
                setEntregasAdmin(lista)
              }
            })
            .catch(() => {}),
          api
            .getUsuariosAdmin()
            .then((lista) => {
              if (!estaCancelado() && Array.isArray(lista)) {
                setUsuariosAdmin(lista)
              }
            })
            .catch(() => {})
        )
      }
      if (rol === 'reciclador' || rol === 'admin') {
        tareas.push(
          api
            .getEntregasRed(200)
            .then((data) => {
              if (!estaCancelado() && data && Array.isArray(data.entregas)) {
                setEntregasRed(data)
              }
            })
            .catch(() => {})
        )
      }
      await Promise.all(tareas)
    },
    [notificar]
  )

  // Sincronización inicial con el backend si VITE_API_URL está configurada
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
        if (!cancelado) {
          notificar(
            'No se pudo conectar con la API de EcoRed; mostrando catálogo local de respaldo.',
            'warning'
          )
        }
      })
    return () => {
      cancelado = true
    }
  }, [])

  // Cargar historial propio y vistas por rol cuando hay sesión y backend activo
  useEffect(() => {
    if (!API_ACTIVA || !usuario) return
    const token = localStorage.getItem('ecored_token')
    if (!token) return
    let cancelado = false
    api
      .getMisEntregas()
      .then((remotas) => {
        if (!cancelado && Array.isArray(remotas)) {
          setEntregas(remotas)
        }
      })
      .catch(() => {
        if (!cancelado) {
          notificar('No se pudo sincronizar tu historial de entregas.', 'warning')
        }
      })
    if (usuario.rol !== 'admin') {
      setAdminMetrics(null)
      setBiAdmin(null)
      setEntregasAdmin([])
      setUsuariosAdmin([])
    }
    if (usuario.rol !== 'reciclador' && usuario.rol !== 'admin') {
      setEntregasRed({ resumen: null, entregas: [] })
    }
    void sincronizarVistasRol(usuario.rol, {
      silenciarErrores: false,
      estaCancelado: () => cancelado
    })
    return () => {
      cancelado = true
    }
  }, [usuario, notificar, sincronizarVistasRol])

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
    if (API_ACTIVA) return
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

  useEffect(() => {
    if (!API_ACTIVA) return
    try {
      if (localStorage.getItem('ecored_usuario_v3') && !localStorage.getItem('ecored_token')) {
        setUsuario(null)
      }
    } catch {}
    const onUnauthorized = () => {
      setUsuario(null)
      notificar('Tu sesión expiró. Inicia sesión nuevamente.', 'warning')
    }
    window.addEventListener('ecored:unauthorized', onUnauthorized)
    return () => window.removeEventListener('ecored:unauthorized', onUnauthorized)
  }, [setUsuario, notificar])

  const cambiarEstadoPunto = async (id, nuevoEstado) => {
    if (API_ACTIVA) {
      try {
        const res = await api.actualizarEstadoPunto(id, nuevoEstado)
        setPuntos((prev) =>
          prev.map((p) =>
            p.id === id
              ? { ...p, estado: res.estado, vencidoVerificacion: false, verificado: res.verificado || p.verificado }
              : p
          )
        )
        if (nuevoEstado === 'ver') {
          setReportes((rs) => rs.filter((r) => r.puntoId !== id))
        }
        notificar(
          nuevoEstado === 'ver'
            ? 'Punto verificado y actualizado con fecha de hoy'
            : `Estado actualizado a "${nuevoEstado}"`,
          'success'
        )
      } catch (err) {
        notificar(err.message || 'No se pudo actualizar el punto.', 'warning')
      }
      return
    }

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
    notificar(
      nuevoEstado === 'ver'
        ? 'Punto verificado y actualizado con fecha de hoy'
        : `Estado actualizado a "${nuevoEstado}"`,
      'success'
    )
  }

  const reportarPunto = async (punto, motivo, detalle) => {
    const detalleFinal = detalle || 'Sin observaciones adicionales'
    if (API_ACTIVA) {
      try {
        const creado = await api.crearReporte({ puntoId: punto.id, motivo, detalle: detalleFinal })
        setReportes((prev) => [{ ...creado, punto: punto.nombre }, ...prev])
        setPuntos((prev) => prev.map((p) => (p.id === punto.id ? { ...p, estado: 'rep' } : p)))
        notificar('Reporte registrado. El equipo de soporte revisará la información.', 'warning')
      } catch (err) {
        notificar(err.message || 'Debes iniciar sesión para reportar un punto.', 'warning')
      }
      return
    }

    const nuevoReporte = {
      id: Date.now(),
      puntoId: punto.id,
      punto: punto.nombre,
      motivo,
      detalle: detalleFinal,
      fecha: fechaHoyPE(),
      reportadoPor: usuario ? usuario.nombre : 'Ciudadano anónimo'
    }
    setReportes((prev) => [nuevoReporte, ...prev])
    setPuntos((prev) =>
      prev.map((p) => (p.id === punto.id ? { ...p, estado: 'rep' } : p))
    )
    notificar('Reporte registrado. El equipo de soporte revisará la información.', 'warning')
  }

  const proponerPunto = async (datos) => {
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

    if (API_ACTIVA) {
      try {
        const res = await api.crearPunto(nuevo)
        setPuntos((prev) => [{ ...nuevo, id: res.id }, ...prev])
        notificar('Punto propuesto enviado a revisión del administrador.', 'success')
      } catch (err) {
        notificar(err.message || 'No se pudo registrar la propuesta.', 'warning')
      }
      return
    }

    setPuntos((prev) => [nuevo, ...prev])
    notificar('Punto propuesto enviado a revisión del administrador.', 'success')
  }

  const registrarEntrega = async (datos) => {
    const kgNum = parseFloat(datos.kg) || 1
    const puntoNum = parseInt(datos.puntoId, 10)
    const fechaVal = datos.fecha || fechaHoyPE()

    if (API_ACTIVA) {
      try {
        const fechaIso = /^\d{4}-\d{2}-\d{2}$/.test(fechaVal)
          ? fechaVal
          : new Date().toISOString().slice(0, 10)
        const creada = await api.crearEntrega({
          puntoId: puntoNum,
          materialId: datos.material,
          kg: kgNum,
          fecha: fechaIso
        })
        setEntregas((prev) => [{ ...creada, puntoNombre: datos.puntoNombre }, ...prev])
        if (usuario?.rol === 'admin' || usuario?.rol === 'reciclador') {
          void sincronizarVistasRol(usuario.rol, { silenciarErrores: true })
        }
        notificar('Entrega registrada exitosamente en tu historial ciudadano.', 'success')
      } catch (err) {
        notificar(err.message || 'No se pudo registrar la entrega.', 'warning')
      }
      return
    }

    const nueva = {
      id: Date.now(),
      material: datos.material,
      materialNombre: datos.materialNombre,
      kg: kgNum,
      puntoId: puntoNum,
      puntoNombre: datos.puntoNombre,
      fecha: fechaVal,
      estado: 'completada'
    }
    setEntregas((prev) => [nueva, ...prev])
    notificar('Entrega registrada exitosamente en tu historial ciudadano.', 'success')
  }

  const atenderReporte = async (id) => {
    if (API_ACTIVA) {
      try {
        const res = await api.atenderReporte(id)
        setReportes((prev) => prev.filter((r) => r.id !== id))
        if (res?.puntoId && res?.puntoEstado) {
          setPuntos((prev) =>
            prev.map((p) => (p.id === res.puntoId ? { ...p, estado: res.puntoEstado } : p))
          )
        }
        notificar('Reporte atendido y cerrado por el administrador.', 'info')
      } catch (err) {
        notificar(err.message || 'No se pudo cerrar el reporte.', 'warning')
      }
      return
    }
    const objetivo = reportes.find((r) => r.id === id)
    const quedanPendientes =
      objetivo && reportes.some((r) => r.id !== id && r.puntoId === objetivo.puntoId)
    setReportes((prev) => prev.filter((r) => r.id !== id))
    if (objetivo && !quedanPendientes) {
      setPuntos((prev) =>
        prev.map((p) => {
          if (p.id !== objetivo.puntoId || p.estado !== 'rep') return p
          const fechaVerif = parseFechaPE(p.verificado)
          const vigente =
            fechaVerif &&
            Math.floor((new Date() - fechaVerif) / (1000 * 60 * 60 * 24)) <= DIAS_VIGENCIA_VERIFICACION
          return { ...p, estado: vigente ? 'ver' : 'pen' }
        })
      )
    }
    notificar('Reporte atendido y cerrado por el administrador.', 'info')
  }

  const agregarResena = async (puntoId, rating, comentario) => {
    if (API_ACTIVA) {
      try {
        const creada = await api.crearResena(puntoId, { rating, comentario })
        setPuntos((prev) =>
          prev.map((p) =>
            p.id === puntoId ? { ...p, resenas: [creada, ...(p.resenas || [])] } : p
          )
        )
        notificar('Tu valoración fue registrada en la ficha del punto.', 'success')
      } catch (err) {
        notificar(err.message || 'Inicia sesión para publicar una valoración.', 'warning')
      }
      return
    }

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
    notificar('Tu valoración fue registrada en la ficha del punto.', 'success')
  }

  const cambiarRolUsuario = async (id, nuevoRol) => {
    if (API_ACTIVA) {
      try {
        const actualizado = await api.actualizarRolUsuario(id, nuevoRol)
        setUsuariosAdmin((prev) =>
          prev.map((u) => (u.id === id ? { ...u, rol: actualizado.rol } : u))
        )
        notificar(
          `Rol actualizado a "${nuevoRol}". El usuario verá los nuevos permisos al iniciar sesión nuevamente.`,
          'success'
        )
      } catch (err) {
        notificar(err.message || 'No se pudo actualizar el rol.', 'warning')
      }
      return
    }
    setUsuariosAdmin((prev) =>
      prev.map((u) => (u.id === id ? { ...u, rol: nuevoRol } : u))
    )
    notificar(`Rol actualizado a "${nuevoRol}".`, 'success')
  }

  return (
    <Ctx.Provider
      value={{
        puntos,
        reportes,
        entregas,
        adminMetrics,
        biAdmin,
        recargarBiAdmin: () =>
          usuario?.rol === 'admin' ? sincronizarVistasRol('admin', { silenciarErrores: true }) : Promise.resolve(),
        entregasAdmin,
        entregasRed,
        usuariosAdmin,
        usuario,
        setUsuario,
        aviso,
        notificar,
        cambiarEstadoPunto,
        cambiarRolUsuario,
        reportarPunto,
        proponerPunto,
        registrarEntrega,
        atenderReporte,
        agregarResena
      }}
    >
      {children}
    </Ctx.Provider>
  )
}
