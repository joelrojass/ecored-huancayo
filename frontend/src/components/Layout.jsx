import { NavLink, Link, Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { Logo } from './Ui'
import { useApp } from '../context/AppContext'
import {
  IconHoja,
  IconPin,
  IconBuscar,
  IconUser,
  IconEscudo,
  IconCheck,
  IconAlerta,
  IconInfo
} from './Icons'

export default function Layout() {
  const { aviso, usuario, setUsuario } = useApp()
  const { pathname } = useLocation()
  const [menuUsuarioAbierto, setMenuUsuarioAbierto] = useState(false)

  // Scroll arriba en cada cambio de ruta
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMenuUsuarioAbierto(false)
  }, [pathname])

  return (
    <div className="min-h-screen flex flex-col bg-bg text-ink pb-24 md:pb-0">
      {/* Header Desktop al estilo Referencia 2 (Envarn) */}
      <header className="sticky top-0 z-30 bg-bg/95 backdrop-blur-md border-b border-ln/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Logo a la izquierda */}
          <Link to="/" className="flex items-center gap-2">
            <Logo />
          </Link>

          {/* Menú Central Limpio */}
          <nav className="hidden md:flex items-center gap-8">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors duration-150 ${
                  isActive ? 'text-ink font-bold border-b-2 border-ink pb-1' : 'text-mut hover:text-ink'
                }`
              }
            >
              Inicio
            </NavLink>
            <NavLink
              to="/mapa"
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors duration-150 ${
                  isActive ? 'text-ink font-bold border-b-2 border-ink pb-1' : 'text-mut hover:text-ink'
                }`
              }
            >
              Puntos de Acopio
            </NavLink>
            <NavLink
              to="/guia"
              className={({ isActive }) =>
                `text-sm font-semibold transition-colors duration-150 ${
                  isActive ? 'text-ink font-bold border-b-2 border-ink pb-1' : 'text-mut hover:text-ink'
                }`
              }
            >
              Cómo Reciclar
            </NavLink>
          </nav>

          {/* Acciones a la derecha: Login / Usuario / CTA */}
          <div className="hidden md:flex items-center gap-3">
            {usuario ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuUsuarioAbierto(!menuUsuarioAbierto)}
                  className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-white/80 border border-ln hover:border-ink transition"
                >
                  <div className="w-7 h-7 rounded-full bg-pri text-prt flex items-center justify-center text-xs font-bold">
                    {usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-xs font-bold text-ink max-w-[120px] truncate">
                    {usuario.nombre}
                  </span>
                  <svg className="w-3.5 h-3.5 text-mut" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                {/* Dropdown de usuario */}
                {menuUsuarioAbierto && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-hover border border-ln p-2 z-50 animate-in fade-in zoom-in-95">
                    <div className="px-3 py-2 border-b border-ln/60">
                      <p className="text-xs font-bold text-ink truncate">{usuario.nombre}</p>
                      <p className="text-[11px] text-mut truncate">{usuario.email}</p>
                    </div>

                    <Link
                      to="/cuenta"
                      onClick={() => setMenuUsuarioAbierto(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink rounded-xl hover:bg-sf transition mt-1"
                    >
                      <IconUser className="w-4 h-4 text-mut" />
                      <span>Mi Cuenta y Entregas</span>
                    </Link>

                    {usuario.rol === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuUsuarioAbierto(false)}
                        className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink rounded-xl hover:bg-sf transition"
                      >
                        <IconEscudo className="w-4 h-4 text-acc" />
                        <span>Panel de Administración</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setUsuario(null)
                        setMenuUsuarioAbierto(false)
                      }}
                      className="w-full text-left flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 rounded-xl hover:bg-red-50 transition border-t border-ln/50 mt-1"
                    >
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="text-xs font-bold text-ink hover:text-acc transition px-3 py-2"
              >
                Iniciar Sesión
              </Link>
            )}

            <Link
              to="/mapa"
              className="btn !bg-pri !text-prt text-xs !py-2.5 !px-5"
            >
              <span>Buscar Puntos</span>
            </Link>
          </div>

          {/* Menú Móvil Bar */}
          <div className="md:hidden flex items-center gap-2">
            {usuario ? (
              <Link
                to="/cuenta"
                className="w-8 h-8 rounded-full bg-pri text-prt flex items-center justify-center text-xs font-bold"
              >
                {usuario.nombre ? usuario.nombre.charAt(0).toUpperCase() : 'U'}
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-xs font-bold text-ink bg-white/90 px-3.5 py-1.5 rounded-full border border-ln"
              >
                Ingresar
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>

      {/* Footer Editorial y Limpio */}
      <footer className="mt-auto border-t border-ln bg-[#D5DFC9] text-xs text-mut py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-1.5">
              <Logo />
              <p className="text-xs text-ink/80 max-w-md leading-relaxed">
                Plataforma colaborativa para la localización y entrega responsable de residuos reciclables en la provincia de Huancayo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-ink/80">
              <Link to="/" className="hover:text-ink transition">Inicio</Link>
              <Link to="/mapa" className="hover:text-ink transition">Puntos de Acopio</Link>
              <Link to="/guia" className="hover:text-ink transition">Cómo Reciclar</Link>
              <Link to="/cuenta" className="hover:text-ink transition">Mi Cuenta</Link>
              <a
                href="mailto:joelrh2731@gmail.com?subject=Soporte%20y%20Quejas%20-%20EcoRed%20Huancayo"
                className="hover:text-ink transition"
                title="Contacto de soporte y atención de quejas"
              >
                Contacto y soporte: joelrh2731@gmail.com
              </a>
              <Link to="/privacidad" className="hover:text-ink underline transition">Política de Privacidad</Link>
            </div>
          </div>

          <div className="pt-6 border-t border-ln/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-[11px] text-mut">
            <p>© EcoRed Huancayo · Red Colaborativa de Reciclaje. Huancayo, Junín, Perú.</p>
            <p className="text-ink/70">Compromiso con la economía circular y la valorización de residuos.</p>
          </div>
        </div>
      </footer>

      {/* Barra de Navegación Móvil Inferior */}
      <nav
        className="md:hidden fixed left-3 right-3 bottom-3 z-40 bg-white/95 backdrop-blur-md border border-ln p-1.5 rounded-full shadow-hover flex justify-around items-center"
        aria-label="Navegación móvil"
      >
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all duration-200 ${
              isActive ? 'bg-pri text-prt shadow-sm scale-105' : 'text-mut hover:text-ink'
            }`
          }
        >
          <IconHoja className="w-5 h-5" strokeWidth={2} />
          <span className="text-[10px] font-semibold mt-0.5">Inicio</span>
        </NavLink>

        <NavLink
          to="/mapa"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all duration-200 ${
              isActive ? 'bg-pri text-prt shadow-sm scale-105' : 'text-mut hover:text-ink'
            }`
          }
        >
          <IconPin className="w-5 h-5" strokeWidth={2} />
          <span className="text-[10px] font-semibold mt-0.5">Puntos</span>
        </NavLink>

        <NavLink
          to="/guia"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all duration-200 ${
              isActive ? 'bg-pri text-prt shadow-sm scale-105' : 'text-mut hover:text-ink'
            }`
          }
        >
          <IconBuscar className="w-5 h-5" strokeWidth={2} />
          <span className="text-[10px] font-semibold mt-0.5">Guía</span>
        </NavLink>

        <NavLink
          to={usuario ? "/cuenta" : "/login"}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all duration-200 ${
              isActive ? 'bg-pri text-prt shadow-sm scale-105' : 'text-mut hover:text-ink'
            }`
          }
        >
          <IconUser className="w-5 h-5" strokeWidth={2} />
          <span className="text-[10px] font-semibold mt-0.5">
            {usuario ? 'Cuenta' : 'Ingresar'}
          </span>
        </NavLink>

        {usuario && usuario.rol === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-3 rounded-full transition-all duration-200 ${
                isActive ? 'bg-pri text-prt shadow-sm scale-105' : 'text-mut hover:text-ink'
              }`
            }
          >
            <IconEscudo className="w-5 h-5" strokeWidth={2} />
            <span className="text-[10px] font-semibold mt-0.5">Admin</span>
          </NavLink>
        )}
      </nav>

      {/* Toast Notificación */}
      {aviso && (
        <div
          role="status"
          className="fixed top-4 left-1/2 z-50 toast-anim max-w-sm w-[90%] flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-hover border border-ln bg-white text-ink text-xs font-semibold"
        >
          {aviso.tipo === 'success' && (
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <IconCheck className="w-3.5 h-3.5" />
            </div>
          )}
          {aviso.tipo === 'warning' && (
            <div className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <IconAlerta className="w-3.5 h-3.5" />
            </div>
          )}
          {aviso.tipo === 'info' && (
            <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <IconInfo className="w-3.5 h-3.5" />
            </div>
          )}
          <span className="flex-1">{aviso.mensaje}</span>
        </div>
      )}
    </div>
  )
}
