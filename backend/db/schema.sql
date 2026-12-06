-- Esquema relacional PostgreSQL para EcoRed Huancayo
-- Compatible con PostgreSQL estándar y PostGIS opcional (Supabase / Render / Docker)
-- Alineado al modelo OLTP descrito en el informe y preparado para ETL hacia SQL Server (BI)

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  rol VARCHAR(20) NOT NULL DEFAULT 'ciudadano' CHECK (rol IN ('ciudadano', 'reciclador', 'admin')),
  zona VARCHAR(60) NOT NULL DEFAULT 'El Tambo',
  consentimiento_datos BOOLEAN NOT NULL DEFAULT FALSE,
  fecha_consentimiento TIMESTAMPTZ,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS materiales (
  id VARCHAR(20) PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  subtitulo VARCHAR(200) NOT NULL,
  que_si TEXT NOT NULL,
  que_no TEXT NOT NULL,
  preparacion TEXT NOT NULL,
  co2_factor NUMERIC(6, 3) NOT NULL CHECK (co2_factor >= 0)
);

CREATE TABLE IF NOT EXISTS puntos_acopio (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(180) NOT NULL,
  tipo VARCHAR(100) NOT NULL,
  zona VARCHAR(60) NOT NULL,
  direccion VARCHAR(200) NOT NULL,
  referencia VARCHAR(220),
  horario VARCHAR(180) NOT NULL,
  telefono VARCHAR(80) DEFAULT 'Consultar canal institucional',
  responsable VARCHAR(160) NOT NULL,
  fuente_publica VARCHAR(220),
  descripcion TEXT,
  estado VARCHAR(10) NOT NULL DEFAULT 'pen' CHECK (estado IN ('ver', 'pen', 'rep', 'off')),
  fecha_ultima_verificacion DATE,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  responsable_usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS punto_material (
  punto_id INTEGER NOT NULL REFERENCES puntos_acopio(id) ON DELETE CASCADE,
  material_id VARCHAR(20) NOT NULL REFERENCES materiales(id) ON DELETE CASCADE,
  observaciones VARCHAR(200),
  PRIMARY KEY (punto_id, material_id)
);

CREATE TABLE IF NOT EXISTS entregas (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  punto_id INTEGER NOT NULL REFERENCES puntos_acopio(id) ON DELETE RESTRICT,
  material_id VARCHAR(20) NOT NULL REFERENCES materiales(id) ON DELETE RESTRICT,
  kg NUMERIC(8, 2) NOT NULL CHECK (kg > 0),
  co2_evitado_kg NUMERIC(10, 3) NOT NULL DEFAULT 0,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  estado VARCHAR(20) NOT NULL DEFAULT 'completada' CHECK (estado IN ('coordinada', 'completada', 'cancelada')),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reportes (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  punto_id INTEGER NOT NULL REFERENCES puntos_acopio(id) ON DELETE CASCADE,
  motivo VARCHAR(160) NOT NULL,
  detalle TEXT NOT NULL,
  reportado_por VARCHAR(120) DEFAULT 'Ciudadano anónimo',
  estado VARCHAR(20) NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'atendido')),
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  atendido_en TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS resenas (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  punto_id INTEGER NOT NULL REFERENCES puntos_acopio(id) ON DELETE CASCADE,
  autor_visible VARCHAR(100) NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comentario TEXT NOT NULL,
  moderado BOOLEAN NOT NULL DEFAULT TRUE,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE IF NOT EXISTS encuestas_sus (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
  distrito VARCHAR(60) NOT NULL,
  q1 SMALLINT NOT NULL CHECK (q1 BETWEEN 1 AND 5),
  q2 SMALLINT NOT NULL CHECK (q2 BETWEEN 1 AND 5),
  q3 SMALLINT NOT NULL CHECK (q3 BETWEEN 1 AND 5),
  q4 SMALLINT NOT NULL CHECK (q4 BETWEEN 1 AND 5),
  q5 SMALLINT NOT NULL CHECK (q5 BETWEEN 1 AND 5),
  q6 SMALLINT NOT NULL CHECK (q6 BETWEEN 1 AND 5),
  q7 SMALLINT NOT NULL CHECK (q7 BETWEEN 1 AND 5),
  q8 SMALLINT NOT NULL CHECK (q8 BETWEEN 1 AND 5),
  q9 SMALLINT NOT NULL CHECK (q9 BETWEEN 1 AND 5),
  q10 SMALLINT NOT NULL CHECK (q10 BETWEEN 1 AND 5),
  puntaje_sus NUMERIC(5, 2) NOT NULL,
  interes_uso_likert SMALLINT NOT NULL CHECK (interes_uso_likert BETWEEN 1 AND 5),
  fecha DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE INDEX IF NOT EXISTS idx_puntos_zona_estado ON puntos_acopio(zona, estado);
CREATE INDEX IF NOT EXISTS idx_entregas_fecha ON entregas(fecha);
CREATE INDEX IF NOT EXISTS idx_reportes_estado ON reportes(estado);

-- Bloquear acceso directo mediante API pública (anon/authenticated) en Supabase PostgREST;
-- el rol administrador de conexión desde el backend (postgres) omite RLS de forma nativa.
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE materiales ENABLE ROW LEVEL SECURITY;
ALTER TABLE puntos_acopio ENABLE ROW LEVEL SECURITY;
ALTER TABLE punto_material ENABLE ROW LEVEL SECURITY;
ALTER TABLE entregas ENABLE ROW LEVEL SECURITY;
ALTER TABLE reportes ENABLE ROW LEVEL SECURITY;
ALTER TABLE resenas ENABLE ROW LEVEL SECURITY;
ALTER TABLE encuestas_sus ENABLE ROW LEVEL SECURITY;
