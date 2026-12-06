import { useState } from 'react'
import { Modal, Campo } from './Ui'
import { useApp } from '../context/AppContext'
import { IconAlerta } from './Icons'

export default function ReporteModal({ punto, onClose }) {
  const { reportarPunto } = useApp()
  const [motivo, setMotivo] = useState('Horario de atención incorrecto')
  const [detalle, setDetalle] = useState('')

  const opcionesMotivo = [
    'Horario de atención incorrecto',
    'El punto ya no opera en esta dirección',
    'No recibe los materiales indicados en la ficha',
    'Contenedores colmados / falta de capacidad',
    'Problemas con el canal de contacto',
    'Otro motivo'
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    reportarPunto(punto, motivo, detalle)
    onClose()
  }

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Reportar información del punto"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3 bg-sf/60 rounded-2xl flex items-start gap-3 border border-ln">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <IconAlerta className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-ink">{punto.nombre}</h4>
            <p className="text-xs text-mut">{punto.zona} · {punto.direccion}</p>
          </div>
        </div>

        <Campo label="¿Cuál es el problema identificado?" required>
          <select
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            className="inp font-medium"
            required
          >
            {opcionesMotivo.map((op) => (
              <option key={op} value={op}>
                {op}
              </option>
            ))}
          </select>
        </Campo>

        <Campo
          label="Detalles adicionales (opcional)"
          ayuda="Ayuda al equipo de moderación y a la red a verificar la información en campo."
        >
          <textarea
            rows={3}
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            placeholder="Ej: Fui hoy miércoles a las 11:00 am y el portón estaba cerrado con letrero de traslado..."
            className="inp resize-none"
          />
        </Campo>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-outline flex-1"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn bg-[#8C341F] hover:bg-[#722A18] text-white flex-1"
          >
            Enviar Reporte
          </button>
        </div>
      </form>
    </Modal>
  )
}
