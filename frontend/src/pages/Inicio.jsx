import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { MATERIALES } from '../data/materiales'
import { useApp } from '../context/AppContext'
import { MaterialIcono, BadgeEstado, SelloCircular } from '../components/Ui'
import BienvenidaModal from '../components/BienvenidaModal'
import {
  BordeBotanicoFrame,
  SeparadorBotanico
} from '../components/BordesEcologicos'
import {
  IconBuscar,
  IconPin,
  IconClock,
  IconFlechaDerecha,
  IconHoja
} from '../components/Icons'

export default function Inicio() {
  const [query, setQuery] = useState('')
  const [mostrarBienvenida, setMostrarBienvenida] = useState(false)
  const navigate = useNavigate()
  const { puntos } = useApp()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('bienvenida') === '1') {
      setMostrarBienvenida(true)
      return
    }
    if (params.get('nobanner') === '1') {
      setMostrarBienvenida(false)
      return
    }
    const yaVisto = sessionStorage.getItem('ecored_bienvenida_vista')
    const ocultoPermanente = localStorage.getItem('ecored_bienvenida_oculta')
    if (!yaVisto && !ocultoPermanente) {
      setMostrarBienvenida(true)
    }
  }, [])

  const puntosVerificados = puntos.filter((p) => p.estado === 'ver')
  const puntosDestacados = puntosVerificados.slice(0, 3)

  const handleBuscar = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/mapa?q=${encodeURIComponent(query.trim())}`)
    } else {
      navigate('/mapa')
    }
  }

  return (
    <div className="space-y-12 md:space-y-16 relative">
      {/* Modal de Bienvenida Automático */}
      <BienvenidaModal
        abierto={mostrarBienvenida}
        onClose={() => setMostrarBienvenida(false)}
      />

      {/* HERO SECTION - Fiel a la Referencia 2 (Envarn) */}
      <section className="relative overflow-hidden rounded-[32px] sm:rounded-[44px] bg-[#DEE5D6] border-2 border-[#C8D3BF] p-6 sm:p-10 lg:p-14 shadow-soft">
        {/* Hojas desenfocadas decorativas en las esquinas superiores */}
        <div className="absolute -top-10 -left-10 w-44 sm:w-60 pointer-events-none opacity-60 select-none -rotate-12 transition-all">
          <img
            src="/images/hojas-desenfocadas-transparente.png"
            alt="Follaje decorativo"
            className="w-full h-auto object-contain blur-[1px]"
          />
        </div>
        <div className="absolute -top-12 -right-12 w-48 sm:w-64 pointer-events-none opacity-50 select-none rotate-45 scale-x-[-1] transition-all">
          <img
            src="/images/hojas-desenfocadas-transparente.png"
            alt="Follaje decorativo"
            className="w-full h-auto object-contain blur-[1px]"
          />
        </div>

        <div className="relative z-10 space-y-8">
          {/* Fila Superior: Titular Editorial + Sello Circular Giratorio */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              {/* Botón sutil de Bienvenida (Sin cuadro de distritos) */}
              <div>
                <button
                  type="button"
                  onClick={() => setMostrarBienvenida(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 border border-[#C8D3BF] text-xs font-bold text-[#386A20] hover:bg-white hover:border-[#1A2810] transition shadow-sm"
                >
                  <IconHoja className="w-3.5 h-3.5" />
                  <span>Conocer EcoRed · Guía de Bienvenida</span>
                </button>
              </div>

              {/* Titular Grande Inspirado en la Referencia Envarn */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#1A2810] tracking-tight leading-[1.06]">
                Protegiendo la Naturaleza,<br />
                Restaurando el Futuro
              </h1>

              <p className="text-xs sm:text-base text-[#4F6041] max-w-xl leading-relaxed">
                Una misión colaborativa para sanar nuestro entorno — conectando a los ciudadanos con recicladores formalizados y centros de acopio autorizados en el Valle del Mantaro.
              </p>

              {/* Botones de Acción Estilo Cápsula (Referencia 2) */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/mapa"
                  className="btn !bg-[#1A2810] !text-[#F3F7ED] !py-3 !px-7 text-xs sm:text-sm font-bold shadow-soft hover:brightness-110"
                >
                  <span>Explorar Puntos de Acopio</span>
                  <IconFlechaDerecha className="w-4 h-4" />
                </Link>
                <Link
                  to="/guia"
                  className="btn-outline !py-3 !px-6 text-xs sm:text-sm font-bold bg-white/70 hover:bg-[#1A2810] hover:text-white"
                >
                  <span>¿Cómo Reciclar?</span>
                </Link>
              </div>
            </div>

            {/* Sello Circular Giratorio con Eslogan Definido y sin repetición */}
            <div className="hidden lg:flex flex-col items-center justify-center shrink-0 pt-2">
              <SelloCircular
                texto="· PROTEGIENDO LA NATURALEZA · RESTAURANDO EL FUTURO ·"
                className="w-36 h-36"
              />
            </div>
          </div>

          {/* Fotografía Central de las Dos Manos (Referencia Envarn: Creación de Adán Ecológica) */}
          <div className="relative rounded-[28px] sm:rounded-[36px] overflow-hidden border-2 border-[#C8D3BF] shadow-lg bg-[#DEE5D6] w-full">
            <img
              src="/images/hero-hands.jpg"
              alt="Mano humana tocando mano de musgo y hojas flotantes - EcoRed Huancayo"
              className="w-full h-[260px] sm:h-[380px] lg:h-[440px] object-cover object-center"
              loading="eager"
            />
            {/* Overlay sutil para legibilidad en la parte inferior */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent flex items-end p-5 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-3 text-white">
                <div className="space-y-1">
                  <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md px-3 py-1 rounded-full border border-white/25 inline-block">
                    Alianza Ciudadana por la Sostenibilidad
                  </span>
                  <p className="text-xs sm:text-sm font-medium text-white/95 max-w-md drop-shadow-sm">
                    Tus residuos separados en origen son el insumo que dignifica el trabajo de los recicladores locales.
                  </p>
                </div>
                <Link
                  to="/login"
                  className="btn !bg-white !text-[#1A2810] hover:!bg-[#F3F7ED] text-xs font-bold shrink-0 self-start sm:self-auto shadow-md"
                >
                  <span>Registrar mi Primera Entrega</span>
                  <IconFlechaDerecha className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Buscador Integrado y Filtros Rápidos */}
          <div className="pt-1 max-w-3xl mx-auto space-y-3">
            <form onSubmit={handleBuscar}>
              <div className="flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-3xl sm:rounded-full border border-[#C8D3BF] shadow-soft focus-within:border-[#386A20] focus-within:ring-2 focus-within:ring-[#386A20]/20 transition-all">
                <div className="flex items-center gap-2.5 px-3 flex-1">
                  <IconBuscar className="w-4 h-4 text-[#4F6041] shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar material o zona (ej. botellas, cartón, El Tambo, Chilca)..."
                    className="w-full bg-transparent text-xs sm:text-sm text-[#18250E] placeholder:text-[#4F6041]/70 outline-none py-1.5"
                  />
                </div>
                <button
                  type="submit"
                  className="btn !bg-[#1A2810] !text-[#F3F7ED] text-xs font-bold sm:px-7 shrink-0 !py-2.5"
                >
                  Buscar
                </button>
              </div>
            </form>

            <div className="flex flex-wrap gap-2 items-center justify-center">
              <span className="text-[11px] font-bold text-[#4F6041] uppercase tracking-wider mr-1">
                Materiales prioritarios:
              </span>
              {Object.entries(MATERIALES).map(([id, m]) => (
                <button
                  key={id}
                  onClick={() => navigate(`/mapa?mat=${id}`)}
                  className="chip bg-white text-[#18250E] text-xs font-semibold py-1.5 px-3 hover:border-[#1A2810]"
                >
                  <MaterialIcono tipo={id} className="w-3.5 h-3.5 text-[#386A20]" />
                  <span>{m.nombre}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN 3 PASOS - Con Imágenes sin Fondo y Bordes Botánicos */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1.5 relative">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4F6041]">
            Paso a paso
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1A2810] tracking-tight">
            ¿Cómo funciona EcoRed?
          </h2>
          <p className="text-xs sm:text-sm text-[#4F6041]">
            Un flujo transparente y sencillo para canalizar residuos secos hacia su valorización.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Tarjeta 1: Mano y Brote Transparente */}
          <BordeBotanicoFrame className="bg-white flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-full bg-[#EDF3E6] text-[#1A2810] font-black flex items-center justify-center text-xs border border-[#C8D3BF]">
                  01
                </span>
                <span className="text-[10px] font-bold text-[#386A20] uppercase tracking-wider bg-[#EDF3E6] px-2.5 py-1 rounded-full">
                  Origen Limpio
                </span>
              </div>

              {/* Imagen sin fondo */}
              <div className="h-32 w-full flex items-center justify-center overflow-hidden py-1">
                <img
                  src="/images/mano-brote-transparente.png"
                  alt="Mano sosteniendo brote de vida"
                  className="max-h-full max-w-full object-contain hover:scale-110 transition-transform duration-300"
                />
              </div>

              <h3 className="font-extrabold text-base text-[#1A2810]">
                1. Clasifica y Prepara
              </h3>
              <p className="text-xs text-[#4F6041] leading-relaxed">
                Revisa la guía técnica para entregar plástico PET, papel, vidrio y RAEE limpios, secos y compactados.
              </p>
            </div>

            <Link
              to="/guia"
              className="text-xs font-bold text-[#386A20] inline-flex items-center gap-1 hover:underline pt-2 border-t border-[#C8D3BF]/60"
            >
              <span>Consultar guía de materiales</span>
              <IconFlechaDerecha className="w-3.5 h-3.5" />
            </Link>
          </BordeBotanicoFrame>

          {/* Tarjeta 2: Foco Verde Transparente */}
          <BordeBotanicoFrame className="bg-white flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-full bg-[#EDF3E6] text-[#1A2810] font-black flex items-center justify-center text-xs border border-[#C8D3BF]">
                  02
                </span>
                <span className="text-[10px] font-bold text-[#386A20] uppercase tracking-wider bg-[#EDF3E6] px-2.5 py-1 rounded-full">
                  Georreferenciado
                </span>
              </div>

              {/* Imagen sin fondo */}
              <div className="h-32 w-full flex items-center justify-center overflow-hidden py-1">
                <img
                  src="/images/foco-verde-transparente.png"
                  alt="Foco ecológico con plantas vivas"
                  className="max-h-full max-w-full object-contain hover:scale-110 transition-transform duration-300"
                />
              </div>

              <h3 className="font-extrabold text-base text-[#1A2810]">
                2. Ubica tu Punto de Acopio
              </h3>
              <p className="text-xs text-[#4F6041] leading-relaxed">
                Localiza estaciones y recicladores en el mapa interactivo con horarios constatados en campo.
              </p>
            </div>

            <Link
              to="/mapa"
              className="text-xs font-bold text-[#386A20] inline-flex items-center gap-1 hover:underline pt-2 border-t border-[#C8D3BF]/60"
            >
              <span>Abrir mapa interactivo</span>
              <IconFlechaDerecha className="w-3.5 h-3.5" />
            </Link>
          </BordeBotanicoFrame>

          {/* Tarjeta 3: Manos sosteniendo Planeta Tierra Verde */}
          <BordeBotanicoFrame className="bg-white flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-full bg-[#EDF3E6] text-[#1A2810] font-black flex items-center justify-center text-xs border border-[#C8D3BF]">
                  03
                </span>
                <span className="text-[10px] font-bold text-[#386A20] uppercase tracking-wider bg-[#EDF3E6] px-2.5 py-1 rounded-full">
                  Impacto Real
                </span>
              </div>

              {/* Imagen sin fondo */}
              <div className="h-32 w-full flex items-center justify-center overflow-hidden py-1">
                <img
                  src="/images/tierra-verde-transparente.png"
                  alt="Manos sosteniendo el planeta tierra verde"
                  className="max-h-full max-w-full object-contain hover:scale-110 transition-transform duration-300"
                />
              </div>

              <h3 className="font-extrabold text-base text-[#1A2810]">
                3. Entrega y Mide tu Aporte
              </h3>
              <p className="text-xs text-[#4F6041] leading-relaxed">
                Entrega tus residuos clasificados y registra tus entregas en tu perfil para acumular kilogramos de CO₂ mitigados.
              </p>
            </div>

            <Link
              to="/login"
              className="text-xs font-bold text-[#386A20] inline-flex items-center gap-1 hover:underline pt-2 border-t border-[#C8D3BF]/60"
            >
              <span>Acceder y registrar entregas</span>
              <IconFlechaDerecha className="w-3.5 h-3.5" />
            </Link>
          </BordeBotanicoFrame>
        </div>
      </section>

      <SeparadorBotanico />

      {/* PUNTOS DE ACOPIO DESTACADOS */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#4F6041]">
              Red Oficial
            </span>
            <h2 className="text-2xl font-extrabold text-[#1A2810] tracking-tight">
              Puntos de Acopio Verificados
            </h2>
          </div>
          <Link to="/mapa" className="btn-outline text-xs !py-2 bg-white/60">
            <span>Ver todos en el mapa</span>
            <IconFlechaDerecha className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {puntosDestacados.map((p) => (
            <div key={p.id} className="card-white p-5 rounded-3xl flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4F6041]">
                    {p.zona}
                  </span>
                  <BadgeEstado estado={p.estado} />
                </div>
                <h3 className="font-extrabold text-base text-[#1A2810] mt-1">
                  {p.nombre}
                </h3>
                <p className="text-xs text-[#4F6041] mt-1 flex items-center gap-1.5">
                  <IconPin className="w-3.5 h-3.5 text-[#386A20] shrink-0" />
                  <span className="truncate">{p.direccion}</span>
                </p>
                <p className="text-xs text-[#4F6041] mt-1 flex items-center gap-1.5">
                  <IconClock className="w-3.5 h-3.5 shrink-0" />
                  <span>{p.horario}</span>
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#C8D3BF]">
                <div className="flex flex-wrap gap-1">
                  {p.materiales.map((m) => (
                    <span
                      key={m}
                      className="text-[11px] font-semibold bg-[#EDF3E6] px-2.5 py-0.5 rounded-full text-[#1A2810]/85"
                    >
                      {MATERIALES[m]?.nombre || m}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-[#4F6041]">
                    Verificado: <b>{p.verificado}</b>
                  </span>
                  <Link
                    to={`/punto/${p.id}`}
                    className="text-xs font-bold text-[#386A20] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Ficha técnica</span>
                    <IconFlechaDerecha className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CONTEXTO Y CIFRAS DE IMPACTO LOCAL */}
      <section className="card bg-card p-6 sm:p-10 border-2 border-[#C8D3BF] shadow-soft space-y-6">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4F6041]">
              Impacto Urbano
            </span>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#1A2810] tracking-tight">
              Hacia una gestión circular de residuos
            </h3>

            <p className="text-xs sm:text-sm text-[#4F6041] leading-relaxed">
              En la provincia de Huancayo se generan más de <b>160 toneladas diarias</b> de residuos sólidos. Facilitar el acceso a información georreferenciada sobre centros de acopio autorizados permite canalizar materiales aprovechables hacia cadenas productivas de reciclaje formal.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-4 bg-white rounded-2xl border border-[#C8D3BF]">
                <p className="text-2xl sm:text-3xl font-black text-[#1A2810]">~160 t</p>
                <p className="text-[11px] font-semibold text-[#4F6041] mt-0.5">Residuos generados al día</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-[#C8D3BF]">
                <p className="text-2xl sm:text-3xl font-black text-[#386A20]">~5%</p>
                <p className="text-[11px] font-semibold text-[#4F6041] mt-0.5">Tasa actual de recuperación</p>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-[#C8D3BF] col-span-2 sm:col-span-1">
                <p className="text-2xl sm:text-3xl font-black text-emerald-800">100%</p>
                <p className="text-[11px] font-semibold text-[#4F6041] mt-0.5">Verificación en campo</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-[#C8D3BF] space-y-3.5">
            <h4 className="font-extrabold text-sm text-[#1A2810]">
              ¿Administras un centro de acopio o asociación?
            </h4>
            <p className="text-xs text-[#4F6041] leading-relaxed">
              Suma tu establecimiento al directorio para recibir entregas de ciudadanos y empresas del sector.
            </p>
            <Link to="/login" className="btn w-full text-xs font-bold !py-2.5 !bg-[#1A2810] !text-[#F3F7ED]">
              <span>Registrar Punto de Acopio</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
