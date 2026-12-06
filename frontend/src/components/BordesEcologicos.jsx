export function BordeBotanicoFrame({ children, className = '', garland = false }) {
  return (
    <div className={`relative rounded-[32px] sm:rounded-[36px] bg-card border-2 border-[#C8D3BF] p-6 sm:p-8 overflow-hidden shadow-soft ${className}`}>
      {/* Esquinas botánicas sutiles */}
      <svg
        className="absolute top-2 left-2 w-8 h-8 text-[#386A20]/40 pointer-events-none"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M4 16C4 9.37 9.37 4 16 4M4 16C4 20 6 24 10 26M4 16C8 16 12 14 14 10" strokeLinecap="round" />
      </svg>
      <svg
        className="absolute top-2 right-2 w-8 h-8 text-[#386A20]/40 pointer-events-none rotate-90"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M4 16C4 9.37 9.37 4 16 4M4 16C4 20 6 24 10 26M4 16C8 16 12 14 14 10" strokeLinecap="round" />
      </svg>

      {garland && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-48 sm:w-64 pointer-events-none opacity-80 select-none">
          <img
            src="/images/guirnalda-botanica-transparente.png"
            alt="Guirnalda"
            className="w-full h-auto"
          />
        </div>
      )}

      {children}
    </div>
  )
}

export function SeparadorBotanico({ className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-3 py-4 text-[#4F6041]/50 ${className}`}>
      <span className="h-[1px] w-16 sm:w-28 bg-[#C8D3BF]" />
      <svg className="w-5 h-5 text-[#386A20]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.75C12 7.8 17 8 17 8z" />
      </svg>
      <span className="h-[1px] w-16 sm:w-28 bg-[#C8D3BF]" />
    </div>
  )
}

export function DoodleFlecha({ className = '' }) {
  return (
    <svg
      className={`w-10 h-10 text-[#386A20] ${className}`}
      viewBox="0 0 60 60"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 20 Q 25 5, 45 15 T 50 45" strokeDasharray="3 3" />
      <path d="M42 42 L 50 48 L 54 38" />
    </svg>
  )
}

export function DoodleReciclaje({ className = '' }) {
  return (
    <svg
      className={`w-8 h-8 text-[#386A20] ${className}`}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M24 6 L12 26 H20 L16 42 L34 22 H26 L30 6 Z" fill="currentColor" fillOpacity="0.1" />
    </svg>
  )
}
