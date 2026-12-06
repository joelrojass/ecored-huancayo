import { useState } from 'react'
import { Modal, Campo } from './Ui'
import { useApp } from '../context/AppContext'
import { MATERIALES } from '../data/materiales'
import { IconCheck, IconClock, IconCalendario } from './Icons'

export default function CoordinarModal({ punto, onClose }) {
  const { usuario, registrarEntrega, notificar } = useApp()
  const [material, setMaterial] = useState(punto.materiales[0] || 'pet')
  const [kg, setKg] = useState('3.0')
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10))
  const [horario, setHorario] = useState('10:00 - 12:00')
  const [contacto, setContacto] = useState(usuario ? usuario.nombre : '')
  const [telefono, setTelefono] = useState('')
  const [enviado, setEnviado] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    // Registrar también como entrega pendiente/coordinada en el historial
    registrarEntrega({
      material,
      materialNombre: MATERIALES[material]?.nombre || material,
      kg,
      puntoId: punto.id,
      puntoNombre: punto.nombre,
      fecha
    })
    setEnviado(true)
    setTimeout(() => {
      onClose()
      notificar(
        `Coordinación enviada a ${punto.nombre}. Te responderán por WhatsApp o llamada.`,
        'success'
      )
    }, 1800)
  }

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Coordinar entrega de residuos"
      maxWidth="max-w-md"
    >
      {enviado ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto">
            <IconCheck className="w-7 h-7" />
          </div>
          <h4 className="text-lg font-extrabold text-ink">¡Entrega coordinada!</h4>
          <p className="text-xs text-mut max-w-xs mx-auto">
            Se ha notificado a {punto.responsable}. También guardamos esta entrega en tu historial ciudadano.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-sf/60 rounded-2xl border border-ln">
            <p className="text-xs text-mut">Destino seleccionado:</p>
            <h4 className="font-bold text-sm text-ink">{punto.nombre}</h4>
            <p className="text-xs text-mut">{punto.horario}</p>
          </div>

          <Campo label="Tipo de material a entregar" required>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="inp font-medium"
            >
              {punto.materiales.map((m) => (
                <option key={m} value={m}>
                  {MATERIALES[m]?.nombre || m}
                </option>
              ))}
            </select>
          </Campo>

          <div className="grid grid-cols-2 gap-3">
            <Campo label="Cantidad aprox. (kg)" required>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={kg}
                onChange={(e) => setKg(e.target.value)}
                className="inp"
                required
              />
            </Campo>

            <Campo label="Fecha estimada" required>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="inp"
                required
              />
            </Campo>
          </div>

          <Campo label="Franja horaria preferida">
            <select
              value={horario}
              onChange={(e) => setHorario(e.target.value)}
              className="inp font-medium"
            >
              <option value="08:30 - 10:30">Mañana (08:30 - 10:30)</option>
              <option value="10:30 - 12:30">Media mañana (10:30 - 12:30)</option>
              <option value="14:00 - 16:00">Tarde (14:00 - 16:00)</option>
              <option value="16:00 - 17:30">Fin de tarde (16:00 - 17:30)</option>
            </select>
          </Campo>

          <div className="grid grid-cols-2 gap-3">
            <Campo label="Tu nombre" required>
              <input
                type="text"
                value={contacto}
                onChange={(e) => setContacto(e.target.value)}
                placeholder="Ej: Lucía Q."
                className="inp"
                required
              />
            </Campo>

            <Campo label="Celular / WhatsApp" required>
              <input
                type="tel"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="964 000 000"
                className="inp"
                required
              />
            </Campo>
          </div>

          <p className="text-[11px] text-mut leading-relaxed">
            Tus datos se usan bajo la <b>Ley N° 29733</b> exclusivamente para concertar esta entrega con el reciclador o encargado del punto.
          </p>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="btn-outline flex-1"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn flex-1"
            >
              Confirmar Entrega
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
