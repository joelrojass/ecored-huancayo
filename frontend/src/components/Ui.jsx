import { ESTADOS, MATERIALES } from '../data/materiales'
import {
  IconHoja,
  IconPlastico,
  IconPapel,
  IconVidrio,
  IconMetal,
  IconRaee,
  IconCerrar,
  IconCheck,
  IconAlerta,
  IconInfo
} from './Icons'

export const Logo = ({ size = 'normal', inverted = false }) => {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`w-9 h-9 rounded-2xl flex items-center justify-center transition-transform hover:scale-105 ${
          inverted ? 'bg-white text-pri shadow-sm' : 'bg-pri text-[#EBF4DC] shadow-soft'
        }`}
      >
        <IconHoja className="w-5 h-5 text-lime" strokeWidth={2.2} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-extrabold tracking-tight ${
            size === 'lg' ? 'text-xl' : 'text-base'
          } ${inverted ? 'text-white' : 'text-ink'}`}
        >
          EcoRed
        </span>
        <span
          className={`text-[10px] font-semibold tracking-wider uppercase mt-0.5 ${
            inverted ? 'text-lime/90' : 'text-mut'
          }`}
        >
          Huancayo
        </span>
      </div>
    </div>
  )
}

export const SelloCircular = ({
  texto = "· PROTEGIENDO LA NATURALEZA · RESTAURANDO EL FUTURO ·",
  className = "w-28 h-28"
}) => {
  const pathId = `sello_${Math.random().toString(36).substring(2, 8)}`
  return (
    <div className={`relative flex items-center justify-center select-none ${className}`}>
      <svg className="w-full h-full animate-[spin_28s_linear_infinite]" viewBox="0 0 100 100">
        <path
          id={pathId}
          d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
          fill="none"
        />
        <text className="text-[6.5px] font-extrabold fill-ink uppercase" style={{ letterSpacing: '0.12em' }}>
          <textPath href={`#${pathId}`} startOffset="0%" textLength="234" lengthAdjust="spacing">
            {texto}
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-0 m-auto w-10 h-10 rounded-full border border-ink/20 flex items-center justify-center bg-white/70 shadow-sm backdrop-blur-sm">
        <IconHoja className="w-5 h-5 text-acc" strokeWidth={2.2} />
      </div>
    </div>
  )
}

export const MaterialIcono = ({ tipo, className = 'w-4 h-4' }) => {
  switch (tipo) {
    case 'pet':
      return <IconPlastico className={className} />
    case 'papel':
      return <IconPapel className={className} />
    case 'vidrio':
      return <IconVidrio className={className} />
    case 'metal':
      return <IconMetal className={className} />
    case 'raee':
      return <IconRaee className={className} />
    default:
      return <IconHoja className={className} />
  }
}

export const BadgeEstado = ({ estado }) => {
  const cfg = ESTADOS[estado] || ESTADOS.pen
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold rounded-full px-2.5 py-0.5 whitespace-nowrap ${cfg.clase}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  )
}

export const MaterialTag = ({ tipo, active = false, onClick, small = false }) => {
  const m = MATERIALES[tipo]
  if (!m) return null

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`chip ${active ? 'chip-active' : ''} ${small ? '!text-[11px] !px-2.5 !py-1' : ''}`}
      >
        <MaterialIcono tipo={tipo} className={small ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
        <span>{m.nombre}</span>
      </button>
    )
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-sf/80 border border-ln/70 text-ink/90 font-medium ${
        small ? 'text-[11px] px-2.5 py-0.5' : 'text-xs px-3 py-1'
      }`}
    >
      <MaterialIcono tipo={tipo} className={small ? 'w-3 h-3 text-acc' : 'w-3.5 h-3.5 text-acc'} />
      <span>{m.nombre}</span>
    </span>
  )
}

export function Modal({ isOpen = true, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm transition-opacity"
      onClick={onClose}
    >
      <div
        className={`card w-full ${maxWidth} max-h-[90vh] overflow-y-auto bg-white p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-ln">
          <h3 className="font-extrabold text-lg text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-mut hover:text-ink hover:bg-sf transition"
            aria-label="Cerrar modal"
          >
            <IconCerrar className="w-5 h-5" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  )
}

export const Campo = ({ label, required = false, ayuda, children, id }) => (
  <div className="space-y-1.5">
    <label htmlFor={id} className="block text-xs font-bold text-ink uppercase tracking-wide">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div>{children}</div>
    {ayuda && <p className="text-[11px] text-mut">{ayuda}</p>}
  </div>
)

export const RatingStars = ({ rating = 5 }) => {
  return (
    <div className="flex items-center gap-0.5 text-amber-500">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}
