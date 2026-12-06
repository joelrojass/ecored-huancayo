import { BadgeEstado, MaterialTag, RatingStars } from './Ui'
import { IconPin, IconClock, IconCalendario, IconFlechaDerecha } from './Icons'

export default function PuntoCard({ p, activo, onClick, onVerDetalle }) {
  return (
    <div
      onClick={onClick}
      className={`card p-4 sm:p-5 w-full text-left transition-all duration-200 cursor-pointer ${
        activo
          ? '!border-acc !border-2 shadow-hover bg-[#FAFDF7]'
          : 'hover:border-acc/70 hover:shadow-soft'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold tracking-wider uppercase text-mut block">
            {p.tipo || p.zona}
          </span>
          <h3 className="font-extrabold text-base text-ink leading-snug mt-0.5">
            {p.nombre}
          </h3>
        </div>
        <BadgeEstado estado={p.estado} />
      </div>

      <div className="mt-2.5 space-y-1 text-xs text-mut">
        <div className="flex items-center gap-1.5 text-ink/80">
          <IconPin className="w-3.5 h-3.5 text-acc shrink-0" />
          <span className="truncate">{p.direccion} ({p.zona})</span>
        </div>
        <div className="flex items-center gap-1.5">
          <IconClock className="w-3.5 h-3.5 text-mut shrink-0" />
          <span>{p.horario}</span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-ln/60">
        <p className="text-[11px] font-semibold text-mut mb-1.5">Materiales aceptados:</p>
        <div className="flex flex-wrap gap-1.5">
          {p.materiales.map((m) => (
            <MaterialTag key={m} tipo={m} small />
          ))}
        </div>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-ln/60 flex items-center justify-between text-[11px] text-mut">
        <div className="flex items-center gap-1">
          <IconCalendario className="w-3 h-3 text-mut/80" />
          <span>Verificación: <b className="text-ink font-semibold">{p.verificado}</b></span>
        </div>

        {p.resenas && p.resenas.length > 0 && (
          <div className="flex items-center gap-1">
            <RatingStars rating={Math.round(p.resenas.reduce((a, b) => a + b.rating, 0) / p.resenas.length)} />
            <span className="font-semibold text-ink">({p.resenas.length})</span>
          </div>
        )}
      </div>

      {activo && onVerDetalle && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onVerDetalle(p)
          }}
          className="btn w-full mt-3 !py-2 text-xs"
        >
          <span>Abrir ficha completa y coordinar</span>
          <IconFlechaDerecha className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}
