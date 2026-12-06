// Datos de puntos de acopio georreferenciados para Huancayo Metropolitano
// Puntos y programas reales verificados en fuentes públicas oficiales (MINAM, MPH, MDT El Tambo, MD Chilca, SUNAT/EO-RS)
// Las reseñas y reportes iniciales mostrados en el MVP son datos sintéticos de demostración.

export const CENTRO_HUANCAYO = [-12.0651, -75.2049]

export const PUNTOS_DEMO = [
  {
    id: 1,
    nombre: 'MAR S.R.L. – Planta La Cantuta',
    tipo: 'Empresa Operadora (EO-RS-0004-18-110106)',
    zona: 'El Tambo',
    direccion: 'Av. La Cantuta N.° 857',
    referencia: 'Sector La Cantuta, El Tambo (RUC 20486952998)',
    materiales: ['pet', 'papel', 'metal'],
    horario: 'Lunes a Sábado · 8:00 a 17:00 (confirmar vía canal oficial)',
    telefono: 'Consultar canal institucional',
    responsable: 'MAR S.R.L. (Registro EO-RS MINAM)',
    fuentePublica: 'Registro Autoritativo EO-RS MINAM / PEI MPH 2024–2029',
    estado: 'ver',
    verificado: '01/12/2026',
    lat: -12.0497,
    lng: -75.222,
    descripcion: 'Operador formalizado para recolección, transporte y comercialización de papel, cartón, plásticos y chatarra metálica.',
    resenas: [
      { usuario: 'Mateo R.', rating: 5, comentario: 'Atención ordenada para entrega de cartón y botellas PET clasificadas.', fecha: '28/11/2026' }
    ]
  },
  {
    id: 2,
    nombre: 'MAR S.R.L. – Acopio Av. Ferrocarril',
    tipo: 'Comercializador / EO-RS Autorizado',
    zona: 'El Tambo',
    direccion: 'Av. Ferrocarril N.° 3010',
    referencia: 'Eje Av. Ferrocarril, El Tambo',
    materiales: ['pet', 'papel', 'metal'],
    horario: 'Lunes a Sábado · 8:30 a 17:00',
    telefono: 'Consultar canal institucional',
    responsable: 'MAR S.R.L. (Registro EO-RS-0004-18-110106)',
    fuentePublica: 'Directorio público de MAR S.R.L. / Registro EO-RS MINAM',
    estado: 'ver',
    verificado: '01/12/2026',
    lat: -12.0458,
    lng: -75.2195,
    descripcion: 'Sede operativa de acopio y valorización de residuos inorgánicos aprovechables secos.',
    resenas: []
  },
  {
    id: 3,
    nombre: 'Asociación de Recicladores Los Indestructibles de R.S. de El Tambo',
    tipo: 'Asociación Formalizada',
    zona: 'El Tambo',
    direccion: 'Pj. Meza N.° 109, Sector 15',
    referencia: 'Pasando el campo deportivo, antes del Puente Breña (RUC 20602185185)',
    materiales: ['pet', 'papel', 'metal'],
    horario: 'Lunes a Sábado · 8:00 a 16:30',
    telefono: 'Consultar canal institucional',
    responsable: 'Asociación Los Indestructibles de R.S. de El Tambo',
    fuentePublica: 'Padrón público SUNAT / Programas de segregación MDT El Tambo',
    estado: 'ver',
    verificado: '02/12/2026',
    lat: -12.0542,
    lng: -75.2248,
    descripcion: 'Asociación de recicladores formalizados dedicada al acopio selectivo de plásticos, cartón, papel y metales.',
    resenas: [
      { usuario: 'Valeria T.', rating: 5, comentario: 'Reciben material limpio y aplastado; buena orientación sobre separación.', fecha: '29/11/2026' }
    ]
  },
  {
    id: 4,
    nombre: 'Estación de Reciclaje Plaza Vea Huancayo (#ReciclaConsciente)',
    tipo: 'Estación de Reciclaje Comercial',
    zona: 'Huancayo Centro',
    direccion: 'Av. Ferrocarril N.° 1035',
    referencia: 'Zona de acceso / estacionamiento del centro comercial Real Plaza',
    materiales: ['pet', 'papel'],
    horario: 'Lunes a Domingo · 9:00 a 21:00',
    telefono: 'Consultar canal institucional',
    responsable: 'Programa #ReciclaConsciente (Supermercados Peruanos)',
    fuentePublica: 'Portal oficial Recicla Consciente',
    estado: 'ver',
    verificado: '02/12/2026',
    lat: -12.0679,
    lng: -75.2072,
    descripcion: 'Módulo de recepción ciudadana para papel, cartón y envases plásticos limpios y secos destinados a asociaciones formales.',
    resenas: [
      { usuario: 'Lucía Q.', rating: 5, comentario: 'Accesible al hacer compras; contenedores señalizados por tipo.', fecha: '30/11/2026' }
    ]
  },
  {
    id: 5,
    nombre: 'Punto RAEE Real Plaza Huancayo (Módulo Claro LS-01)',
    tipo: 'Punto Especializado RAEE',
    zona: 'Huancayo Centro',
    direccion: 'Cruce Av. Giráldez y Av. Ferrocarril (Local LS-01)',
    referencia: 'Interior del Centro Comercial Real Plaza Huancayo',
    materiales: ['raee'],
    horario: 'Lunes a Domingo · 10:00 a 21:00',
    telefono: 'Consultar canal institucional',
    responsable: 'Centro de Atención autorizado / Campañas RAEE',
    fuentePublica: 'Puntos de acopio RAEE MINAM / Directorio Real Plaza Huancayo',
    estado: 'ver',
    verificado: '03/12/2026',
    lat: -12.0672,
    lng: -75.2068,
    descripcion: 'Contenedor autorizado para celulares en desuso, cargadores, cables y accesorios electrónicos menores.',
    resenas: []
  },
  {
    id: 6,
    nombre: 'Puntos Ecológicos UNCP – Ciudad Universitaria',
    tipo: 'Módulo Universitario',
    zona: 'El Tambo',
    direccion: 'Av. Mariscal Castilla N.° 3909',
    referencia: 'Campus principal Ciudad Universitaria UNCP, El Tambo',
    materiales: ['pet', 'papel', 'vidrio', 'metal'],
    horario: 'Lunes a Viernes · 8:00 a 18:00',
    telefono: 'Consultar canal institucional',
    responsable: 'Gestión Ambiental Universitaria – UNCP',
    fuentePublica: 'Portal institucional UNCP (uncp.edu.pe)',
    estado: 'ver',
    verificado: '03/12/2026',
    lat: -12.0392,
    lng: -75.2289,
    descripcion: 'Estaciones diferenciadas distribuidas dentro de la Ciudad Universitaria para plásticos, papel, cartón, vidrio y metales.',
    resenas: [
      { usuario: 'Rodrigo P.', rating: 5, comentario: 'Útil para estudiantes y personal de facultad que separan botellas y papel.', fecha: '01/12/2026' }
    ]
  },
  {
    id: 7,
    nombre: 'MDT El Tambo – Gestión Ambiental / ECOtrueque',
    tipo: 'Punto Limpio Municipal',
    zona: 'El Tambo',
    direccion: 'Av. Mariscal Castilla N.° 1920',
    referencia: 'Sede MDT El Tambo / Jornadas ECOtrueque en Parque Bolognesi',
    materiales: ['pet', 'papel', 'vidrio', 'metal'],
    horario: 'Lunes a Viernes · 8:00 a 16:30 (rutas y campañas por sector)',
    telefono: 'Consultar canal institucional',
    responsable: 'Subgerencia de Gestión Ambiental – MDT El Tambo',
    fuentePublica: 'Portal gob.pe / munieltambo.gob.pe',
    estado: 'ver',
    verificado: '04/12/2026',
    lat: -12.0518,
    lng: -75.2162,
    descripcion: 'Articula 35 puntos estratégicos de recolección selectiva (Umuto, Juan Parra, Chávez, Siglo XX) y campañas ECOtrueque.',
    resenas: []
  },
  {
    id: 8,
    nombre: 'MPH – Programa Recicla Huancayo (Plaza Huamanmarca)',
    tipo: 'Programa Municipal / Rutas Selectivas',
    zona: 'Huancayo Centro',
    direccion: 'Calle Real s/n, Plaza Huamanmarca',
    referencia: 'Centro cívico de Huancayo (coordina 19 rutas selectivas)',
    materiales: ['pet', 'papel', 'vidrio', 'metal'],
    horario: 'Campañas programadas y rutas selectivas (L–S)',
    telefono: 'Consultar canal institucional',
    responsable: 'Gerencia de Servicios Públicos – MPH / Asoc. formalizadas',
    fuentePublica: 'Resolución de Alcaldía N.° 400-2025-MPH/A y gob.pe',
    estado: 'ver',
    verificado: '04/12/2026',
    lat: -12.0685,
    lng: -75.2102,
    descripcion: 'Programa Recicla Huancayo 2025–2029 con jornadas de reciclaje en Plaza Huamanmarca y recolección selectiva en 19 rutas urbanas.',
    resenas: []
  },
  {
    id: 9,
    nombre: 'Municipalidad de Chilca – Chilca Recicla y Transforma',
    tipo: 'Punto Municipal / Asociación Aliada',
    zona: 'Chilca',
    direccion: 'Parque Abel Martínez / Jr. Huancavelica N.° 606',
    referencia: 'Espacio público de acopio en coordinación con Asoc. María Auxiliadora',
    materiales: ['pet', 'papel', 'metal'],
    horario: 'Jornadas Eco-Canje y rutas itinerantes (M–S)',
    telefono: 'Consultar canal institucional',
    responsable: 'Subgerencia de Servicios Públicos y Medio Ambiente – MD Chilca',
    fuentePublica: 'munichilca.gob.pe / Agencia Andina',
    estado: 'ver',
    verificado: '04/12/2026',
    lat: -12.0835,
    lng: -75.2064,
    descripcion: 'Acopio articulado mediante los programas Chilca Sí Recicla y Eco-Canje junto a la Asociación de Recicladores María Auxiliadora.',
    resenas: []
  },
  {
    id: 10,
    nombre: 'Asociación de Recicladores Mundo Saludable',
    tipo: 'Asociación en Verificación de Campo',
    zona: 'Huancayo Centro',
    direccion: 'Zona Piura (Código Plus WQHG+V7R)',
    referencia: 'Sector Piura, Huancayo (pendiente de visita directa de confirmación)',
    materiales: ['pet', 'papel', 'vidrio'],
    horario: 'Por confirmar en campo con responsable',
    telefono: 'Consultar canal institucional',
    responsable: 'Asociación de Recicladores Mundo Saludable',
    fuentePublica: 'Referencia cartográfica pública / Inventario de campo EcoRed (M02)',
    estado: 'pen',
    verificado: 'En revisión (fuente cartográfica 11/2026)',
    lat: -12.0728,
    lng: -75.2243,
    descripcion: 'Candidato identificado en mapeo preliminar pendiente de confirmación presencial de horario y entrega domiciliaria.',
    resenas: []
  }
]

export const REPORTES_DEMO = [
  {
    id: 101,
    puntoId: 10,
    punto: 'Asociación de Recicladores Mundo Saludable',
    motivo: 'Confirmación de horario pendiente',
    detalle: 'Registro sintético de seguimiento: requiere validar horario de atención presencial antes de marcar como verificado.',
    fecha: '02/12/2026',
    reportadoPor: 'Equipo EcoRed (sintético)'
  },
  {
    id: 102,
    puntoId: 4,
    punto: 'Estación de Reciclaje Plaza Vea Huancayo (#ReciclaConsciente)',
    motivo: 'Contenedor próximo a llenarse',
    detalle: 'Reporte sintético de prueba: contenedor de plástico PET al 85% de capacidad en hora punta.',
    fecha: '04/12/2026',
    reportadoPor: 'Lucía Q. (sintético)'
  }
]
