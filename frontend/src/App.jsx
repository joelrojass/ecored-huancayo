import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Inicio from './pages/Inicio'

const Mapa = lazy(() => import('./pages/Mapa'))
const PuntoDetalle = lazy(() => import('./pages/PuntoDetalle'))
const Guia = lazy(() => import('./pages/Guia'))
const Login = lazy(() => import('./pages/Login'))
const Cuenta = lazy(() => import('./pages/Cuenta'))
const Admin = lazy(() => import('./pages/Admin'))
const Privacidad = lazy(() => import('./pages/Privacidad'))

function CargandoRuta() {
  return (
    <div className="py-16 text-center text-sm font-medium text-mut">
      Cargando vista...
    </div>
  )
}

export default function App() {
  return (
    <Suspense fallback={<CargandoRuta />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="mapa" element={<Mapa />} />
          <Route path="punto/:id" element={<PuntoDetalle />} />
          <Route path="guia" element={<Guia />} />
          <Route path="login" element={<Login />} />
          <Route path="cuenta" element={<Cuenta />} />
          <Route path="admin" element={<Admin />} />
          <Route path="privacidad" element={<Privacidad />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
