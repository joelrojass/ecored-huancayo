// Catálogo de materiales reciclables priorizados para Huancayo Metropolitano
// Alineado al Decreto Legislativo N.° 1278 y Ley N.° 32212

export const METODOLOGIA_CO2 = {
  fuente: 'U.S. EPA Waste Reduction Model (WARM) — factores de mitigación por sustitución de materia prima virgen',
  unidad: 'kg CO₂ equivalente evitado por kg de residuo limpio recuperado',
  alcance: 'Estimación referencial del ciclo de valorización (crédito por insumo reciclado). No constituye un inventario oficial de huella de carbono ni un certificado de bonos de carbono.',
  actualizacion: 'Diciembre 2026',
  nota: 'Los factores mostrados en EcoRed convierten a escala métrica (kg CO₂ eq / kg) los rangos de referencia internacional y se recalculan automáticamente sobre los kilogramos declarados por el usuario.'
}

export const MATERIALES = {
  pet: {
    id: 'pet',
    iconKey: 'pet',
    nombre: 'Plástico PET y Rígido',
    subtitulo: 'Botellas de bebidas, envases transparentes y recipientes limpios',
    si: 'Botellas descartables de agua y gaseosa, envases de detergente limpios, tapitas plásticas.',
    no: 'Bolsas plásticas con grasa, envases con restos químicos o aceite de motor, tecnopor, sorbetes.',
    prep: 'Vacía el líquido, enjuaga brevemente, aplasta para reducir volumen y coloca la tapa.',
    co2Factor: 1.5, // kg CO2 eq ahorrado por kg reciclado (referencia WARM)
    ejemplosBusqueda: ['botella', 'plastico', 'gaseosa', 'agua', 'shampoo', 'envase']
  },
  papel: {
    id: 'papel',
    iconKey: 'papel',
    nombre: 'Papel y Cartón',
    subtitulo: 'Cajas, cartulinas, cuadernos usados y periódicos',
    si: 'Cajas de cartón desarmadas, papel bond, hojas de cuaderno, periódicos, revistas limpias.',
    no: 'Papel higiénico, servilletas usadas, cajas de pizza con grasa, papel encerado o plastificado.',
    prep: 'Mantén el material completamente seco, retira grapas o espirales metálicos y ata en atados planos.',
    co2Factor: 0.9,
    ejemplosBusqueda: ['carton', 'papel', 'caja', 'cuaderno', 'periodico', 'archivo', 'hoja']
  },
  vidrio: {
    id: 'vidrio',
    iconKey: 'vidrio',
    nombre: 'Vidrio Hueco',
    subtitulo: 'Botellas, frascos de conserva y envases de vidrio',
    si: 'Botellas de bebidas, licores, frascos de café, mermelada y conservas (transparentes o ámbar).',
    no: 'Vidrio de ventana roto, focos, fluorescentes, espejos, vajilla de cerámica o loza.',
    prep: 'Enjuaga el interior, retira la tapa metálica o de corcho y traslada en cajas seguras sin quebrar.',
    co2Factor: 0.35,
    ejemplosBusqueda: ['vidrio', 'botella de vidrio', 'frasco', 'conserva', 'cafe', 'cerveza']
  },
  metal: {
    id: 'metal',
    iconKey: 'metal',
    nombre: 'Metales y Latas',
    subtitulo: 'Latas de hojalata, conservas, aluminio y chatarra menor',
    si: 'Latas de leche, atún, conservas, latas de gaseosa de aluminio, tapas metálicas, ollas viejas.',
    no: 'Latas con pintura o restos tóxicos, aerosoles con gas residual, pilas y baterías.',
    prep: 'Lava para eliminar restos de comida o grasa, aplasta las latas de aluminio si es posible.',
    co2Factor: 2.1,
    ejemplosBusqueda: ['metal', 'lata', 'atun', 'leche', 'aluminio', 'chatarra', 'fierro']
  },
  raee: {
    id: 'raee',
    iconKey: 'raee',
    nombre: 'RAEE (Aparatos Menores)',
    subtitulo: 'Cargadores, teclados, cables, pequeños electrodomésticos',
    si: 'Cables en desuso, cargadores, teclados, mouses, celulares dados de baja, radios pequeñas.',
    no: 'Fluorescentes partidos, baterías hinchadas de litio, pantallas rotas con fugas.',
    prep: 'Desconecta, no desarmes los circuitos internamente y entrega en puntos especializados.',
    co2Factor: 3.2,
    ejemplosBusqueda: ['raee', 'cable', 'cargador', 'celular', 'computadora', 'teclado', 'aparato']
  }
}

export const ESTADOS = {
  ver: {
    label: 'Verificado',
    clase: 'bg-[#E3EED8] text-[#275317] border border-[#C5DDB2]',
    dot: 'bg-[#3E7B27]',
    desc: 'Datos comprobados en campo o fuente oficial en los últimos 30 días.'
  },
  pen: {
    label: 'En Verificación',
    clase: 'bg-[#F8F1DA] text-[#7A5A12] border border-[#E9DAAD]',
    dot: 'bg-[#B88718]',
    desc: 'Propuesto por la comunidad o con verificación mayor a 30 días; pendiente de reinspección.'
  },
  rep: {
    label: 'Información Reportada',
    clase: 'bg-[#F9E2DB] text-[#8C341F] border border-[#ECC0B3]',
    dot: 'bg-[#C0492E]',
    desc: 'Ciudadanos avisaron posible error de horario o cierre.'
  },
  off: {
    label: 'Desactivado temporal',
    clase: 'bg-[#EAEAEA] text-[#666666] border border-[#D5D5D5]',
    dot: 'bg-[#888888]',
    desc: 'Punto inactivo temporalmente.'
  }
}

export const COLOR_PIN = {
  ver: '#2C5E1A',
  pen: '#B88718',
  rep: '#B93F25',
  off: '#7A8472'
}
