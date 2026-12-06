import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Inicio from './pages/Inicio'
import Mapa from './pages/Mapa'
import PuntoDetalle from './pages/PuntoDetalle'
import Guia from './pages/Guia'
import Login from './pages/Login'
import Cuenta from './pages/Cuenta'
import Admin from './pages/Admin'
import Privacidad from './pages/Privacidad'

export default function App() {
  return (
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
  )
}
