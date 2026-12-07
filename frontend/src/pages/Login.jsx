import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { api } from '../services/api'
import { Campo, Logo } from '../components/Ui'

const API_ACTIVA = Boolean(import.meta.env.VITE_API_URL)

export default function Login() {
  const { usuario, setUsuario, notificar } = useApp()
  const navigate = useNavigate()

  const [tabAuth, setTabAuth] = useState('login') // 'login' | 'registro'
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPass, setLoginPass] = useState('')
  const [cargando, setCargando] = useState(false)

  const [regNombre, setRegNombre] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regZona, setRegZona] = useState('El Tambo')
  const [regPass, setRegPass] = useState('')
  const [regConsent, setRegConsent] = useState(false)

  if (usuario) {
    return <Navigate to={usuario.rol === 'admin' ? '/admin' : '/cuenta'} replace />
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    if (API_ACTIVA) {
      setCargando(true)
      try {
        const res = await api.login({ email: loginEmail.trim(), password: loginPass })
        localStorage.setItem('ecored_token', res.token)
        setUsuario(res.usuario)
        notificar('Has iniciado sesión en EcoRed.', 'success')
        navigate(res.usuario.rol === 'admin' ? '/admin' : '/cuenta')
      } catch (err) {
        notificar(err.message || 'No se pudo iniciar sesión.', 'warning')
      } finally {
        setCargando(false)
      }
      return
    }

    // Modo maqueta estática sin backend: nunca escalar a admin por correo
    setUsuario({
      id: Date.now(),
      nombre: 'Ciudadano Piloto (Demo)',
      email: loginEmail.trim() || 'ciudadano@example.com',
      rol: 'ciudadano',
      zona: 'El Tambo'
    })
    notificar('Sesión de demostración iniciada como Ciudadano.', 'success')
    navigate('/cuenta')
  }

  const handleAccesoRapido = (rol) => {
    if (API_ACTIVA) return
    if (rol === 'admin') {
      setUsuario({
        id: 101,
        nombre: 'Administrador EcoRed (Demo)',
        email: 'admin@example.com',
        rol: 'admin'
      })
      notificar('Ingresaste en modo demostración como Administrador.', 'success')
      navigate('/admin')
    } else if (rol === 'reciclador') {
      setUsuario({
        id: 102,
        nombre: 'Responsable Punto Acopio (Demo)',
        email: 'reciclador@example.com',
        rol: 'reciclador'
      })
      notificar('Ingresaste en modo demostración como Responsable de Punto.', 'success')
      navigate('/cuenta')
    } else {
      setUsuario({
        id: 103,
        nombre: 'Lucía Q. (Demo)',
        email: 'ciudadano@example.com',
        rol: 'ciudadano',
        zona: 'El Tambo'
      })
      notificar('Ingresaste en modo demostración como Ciudadano.', 'success')
      navigate('/cuenta')
    }
  }

  const handleRegistro = async (e) => {
    e.preventDefault()
    if (!regConsent) {
      notificar('Debes aceptar la política de tratamiento de datos personales.', 'warning')
      return
    }

    if (API_ACTIVA) {
      setCargando(true)
      try {
        const res = await api.register({
          nombre: regNombre.trim(),
          email: regEmail.trim(),
          password: regPass,
          zona: regZona,
          consentimientoDatos: true
        })
        localStorage.setItem('ecored_token', res.token)
        setUsuario(res.usuario)
        notificar('Cuenta creada exitosamente.', 'success')
        navigate('/cuenta')
      } catch (err) {
        notificar(err.message || 'No se pudo completar el registro.', 'warning')
      } finally {
        setCargando(false)
      }
      return
    }

    setUsuario({
      id: Date.now(),
      nombre: regNombre.trim(),
      email: regEmail.trim(),
      rol: 'ciudadano',
      zona: regZona
    })
    notificar('Cuenta creada en modo demostración.', 'success')
    navigate('/cuenta')
  }

  return (
    <div className="max-w-md mx-auto py-8 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-block mx-auto mb-1">
          <Logo />
        </div>
        <h1 className="text-2xl font-black text-ink tracking-tight">
          {tabAuth === 'login' ? 'Iniciar Sesión' : 'Crear Cuenta'}
        </h1>
        <p className="text-xs text-mut max-w-xs mx-auto">
          Gestiona tus entregas de reciclaje, consulta tus métricas o propón nuevos puntos de acopio.
        </p>
      </div>

      <div className="card p-6 sm:p-8 bg-white border border-ln shadow-soft space-y-6">
        {/* Selector de pestañas */}
        <div className="flex bg-sf p-1.5 rounded-full border border-ln">
          <button
            type="button"
            onClick={() => setTabAuth('login')}
            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
              tabAuth === 'login' ? 'bg-white text-ink shadow-sm' : 'text-mut hover:text-ink'
            }`}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => setTabAuth('registro')}
            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all ${
              tabAuth === 'registro' ? 'bg-white text-ink shadow-sm' : 'text-mut hover:text-ink'
            }`}
          >
            Crear Cuenta
          </button>
        </div>

        {tabAuth === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <Campo label="Correo electrónico" required>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="ejemplo@correo.com"
                className="inp text-xs"
                required
              />
            </Campo>

            <Campo label="Contraseña" required>
              <input
                type="password"
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="inp text-xs"
                required
              />
            </Campo>

            <button type="submit" disabled={cargando} className="btn w-full !py-3 text-xs font-bold disabled:opacity-60">
              {cargando ? 'Validando...' : 'Ingresar'}
            </button>

            {/* Accesos rápidos disponibles únicamente en modo maqueta estática sin backend */}
            {!API_ACTIVA && (
              <div className="pt-4 border-t border-ln space-y-2">
                <p className="text-[11px] font-bold text-mut text-center uppercase tracking-wider">
                  Ingreso rápido para demostración:
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleAccesoRapido('ciudadano')}
                    className="p-2 rounded-2xl bg-sf hover:bg-white text-ink border border-ln text-[11px] font-bold text-center transition"
                  >
                    Ciudadano
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccesoRapido('reciclador')}
                    className="p-2 rounded-2xl bg-sf hover:bg-white text-ink border border-ln text-[11px] font-bold text-center transition"
                  >
                    Reciclador
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAccesoRapido('admin')}
                    className="p-2 rounded-2xl bg-pri text-prt text-[11px] font-bold text-center hover:brightness-110 transition shadow-xs"
                  >
                    Admin
                  </button>
                </div>
              </div>
            )}
          </form>
        ) : (
          <form onSubmit={handleRegistro} className="space-y-4">
            <Campo label="Nombre y Apellidos" required>
              <input
                type="text"
                value={regNombre}
                onChange={(e) => setRegNombre(e.target.value)}
                placeholder="Ej: Lucía Q."
                className="inp text-xs"
                required
              />
            </Campo>

            <Campo label="Correo electrónico" required>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="inp text-xs"
                required
              />
            </Campo>

            <Campo label="Zona / Distrito" required>
              <select
                value={regZona}
                onChange={(e) => setRegZona(e.target.value)}
                className="inp text-xs font-medium"
              >
                <option value="Huancayo Centro">Huancayo Centro</option>
                <option value="El Tambo">El Tambo</option>
                <option value="Chilca">Chilca</option>
                <option value="San Carlos">San Carlos</option>
              </select>
            </Campo>

            <Campo label="Contraseña (mín. 8 caracteres)" required>
              <input
                type="password"
                value={regPass}
                onChange={(e) => setRegPass(e.target.value)}
                placeholder="••••••••"
                minLength={8}
                className="inp text-xs"
                required
              />
            </Campo>

            <div className="p-3 rounded-2xl bg-sf/60 border border-ln text-[11px]">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regConsent}
                  onChange={(e) => setRegConsent(e.target.checked)}
                  className="mt-0.5 rounded text-acc"
                  required
                />
                <span className="text-ink leading-tight">
                  Acepto la{' '}
                  <Link to="/privacidad" target="_blank" className="underline font-bold text-acc">
                    Política de Privacidad
                  </Link>{' '}
                  y el tratamiento de datos personales conforme a la <b>Ley N.° 29733</b>.
                </span>
              </label>
            </div>

            <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-ink leading-relaxed">
              ¿Eres reciclador formalizado o representante de un punto de acopio? Crea primero tu cuenta aquí y solicita la validación de tu rol escribiendo a{' '}
              <a
                href="mailto:joelrh2731@gmail.com?subject=Solicitud%20de%20Validaci%C3%B3n%20-%20Rol%20Reciclador%20EcoRed"
                className="underline font-bold text-acc"
              >
                joelrh2731@gmail.com
              </a>{' '}
              indicando tu correo registrado y asociación o punto.
            </div>

            <button type="submit" disabled={cargando} className="btn w-full !py-3 text-xs font-bold disabled:opacity-60">
              {cargando ? 'Registrando...' : 'Registrar Cuenta'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
