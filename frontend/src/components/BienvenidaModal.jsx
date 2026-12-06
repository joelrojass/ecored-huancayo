import { useState } from 'react'
import { Link } from 'react-router-dom'
import { IconFlechaDerecha, IconHoja, IconPin, IconCheck } from './Icons'

export default function BienvenidaModal({ abierto, onClose }) {
  const [noVolverAMostrar, setNoVolverAMostrar] = useState(false)

  if (!abierto) return null

  const handleCerrar = () => {
    if (noVolverAMostrar) {
      localStorage.setItem('ecored_bienvenida_oculta', 'true')
    }
    sessionStorage.setItem('ecored_bienvenida_vista', 'true')
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bienvenida-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-md animate-fadeIn"
      onClick={handleCerrar}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl bg-[#DEE5D6] border-2 border-[#C8D3BF] rounded-[32px] sm:rounded-[44px] shadow-2xl overflow-hidden text-ink p-6 sm:p-10 space-y-6 max-h-[92vh] overflow-y-auto"
        style={{
          boxShadow: '0 25px 60px -15px rgba(24, 37, 14, 0.4)'
        }}
      >
        {/* Guirnalda Botánica Superior en Acuarela */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-80 sm:w-[420px] pointer-events-none opacity-90 select-none">
          <img
            src="/images/guirnalda-botanica-transparente.png"
            alt="Guirnalda botánica"
            className="w-full h-auto object-contain"
          />
        </div>

        {/* Botón de Cierre Circular */}
        <button
          onClick={handleCerrar}
          aria-label="Cerrar ventana de bienvenida"
          className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/80 hover:bg-white text-ink border border-[#C8D3BF] flex items-center justify-center text-sm font-bold transition shadow-sm z-20 hover:scale-105"
        >
          ✕
        </button>

        {/* Encabezado Editorial Limpio (Sin recuadro de distritos) */}
        <div className="pt-8 sm:pt-10 text-center space-y-2 relative z-10">
          <h2 id="bienvenida-titulo" className="text-2xl sm:text-4xl font-black text-[#1A2810] tracking-tight leading-tight">
            ¡Bienvenido a EcoRed Huancayo!
          </h2>

          <p className="text-xs sm:text-sm text-[#4F6041] max-w-lg mx-auto leading-relaxed">
            Una plataforma colaborativa para transformar residuos reciclables en impacto ambiental positivo, conectando a vecinos con recicladores formalizados y centros de acopio autorizados.
          </p>
        </div>

        {/* 3 Pilares con Imágenes Transparentes Enriquecidas */}
        <div className="grid sm:grid-cols-3 gap-4 pt-1 relative z-10">
          {/* Tarjeta 1: Puntos con Mano y Brote */}
          <div className="p-4 rounded-3xl bg-white/95 border border-[#C8D3BF] hover:border-[#1A2810] transition-all space-y-2 flex flex-col items-center text-center group shadow-sm">
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center overflow-hidden p-1 group-hover:scale-110 transition-transform duration-300">
              <img
                src="/images/mano-brote-transparente.png"
                alt="Mano sosteniendo brote de vida"
                className="w-full h-full object-contain"
              />
            </div>
            <h3 className="font-extrabold text-sm text-[#1A2810]">
              1. Ubica Puntos
            </h3>
            <p className="text-[11px] text-[#4F6041] leading-relaxed">
              Encuentra centros limpios georreferenciados con horarios y materiales verificados en campo.
            </p>
          </div>

          {/* Tarjeta 2: Educación con Foco Ecológico */}
          <div className="p-4 rounded-3xl bg-white/95 border border-[#C8D3BF] hover:border-[#1A2810] transition-all space-y-2 flex flex-col items-center text-center group shadow-sm">
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center overflow-hidden p-1 group-hover:scale-110 transition-transform duration-300">
              <img
                src="/images/foco-verde-transparente.png"
                alt="Foco ecológico con plantas vivas"
                className="w-full h-full object-contain"
              />
            </div>
            <h3 className="font-extrabold text-sm text-[#1A2810]">
              2. Separa y Valoriza
            </h3>
            <p className="text-[11px] text-[#4F6041] leading-relaxed">
              Guía técnica para entregar plástico PET, papel, cartón, vidrio, metales y RAEE limpios y secos.
            </p>
          </div>

          {/* Tarjeta 3: Impacto con Manos sosteniendo Planeta Verde */}
          <div className="p-4 rounded-3xl bg-white/95 border border-[#C8D3BF] hover:border-[#1A2810] transition-all space-y-2 flex flex-col items-center text-center group shadow-sm">
            <div className="w-24 h-24 rounded-2xl flex items-center justify-center overflow-hidden p-1 group-hover:scale-110 transition-transform duration-300">
              <img
                src="/images/tierra-verde-transparente.png"
                alt="Manos sosteniendo planeta tierra verde"
                className="w-full h-full object-contain"
              />
            </div>
            <h3 className="font-extrabold text-sm text-[#1A2810]">
              3. Mide tu Aporte
            </h3>
            <p className="text-[11px] text-[#4F6041] leading-relaxed">
              Registra tus entregas ciudadanas y calcula la mitigación cuantificada de huella de carbono (kg CO₂ eq).
            </p>
          </div>
        </div>

        {/* Acciones y Checkbox */}
        <div className="pt-3 border-t border-[#C8D3BF] space-y-4 relative z-10">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleCerrar}
              className="btn !bg-[#1A2810] !text-[#F3F7ED] w-full sm:w-auto !py-3 !px-8 text-xs sm:text-sm font-bold shadow-md hover:brightness-110"
            >
              <span>Comenzar a Explorar</span>
              <IconFlechaDerecha className="w-4 h-4" />
            </button>
            <Link
              to="/mapa"
              onClick={handleCerrar}
              className="btn-outline w-full sm:w-auto !py-3 !px-6 text-xs sm:text-sm font-bold bg-white/70 hover:bg-[#1A2810] hover:text-white"
            >
              <span>Abrir Mapa de Acopio</span>
            </Link>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-[#4F6041]">
            <input
              type="checkbox"
              id="noMostrar"
              checked={noVolverAMostrar}
              onChange={(e) => setNoVolverAMostrar(e.target.checked)}
              className="rounded accent-[#386A20] w-3.5 h-3.5 cursor-pointer"
            />
            <label htmlFor="noMostrar" className="cursor-pointer select-none text-[11px]">
              No volver a mostrar esta bienvenida automáticamente
            </label>
          </div>
        </div>
      </div>
    </div>
  )
}
