-- Semilla inicial de EcoRed Huancayo
-- Nota: los puntos corresponden a fuentes públicas oficiales; las cuentas de prueba son 100 % sintéticas (RFC 2606).

INSERT INTO materiales (id, nombre, subtitulo, que_si, que_no, preparacion, co2_factor) VALUES
('pet', 'Plástico PET y Rígido', 'Botellas de bebidas, envases transparentes y recipientes limpios', 'Botellas descartables de agua y gaseosa, envases de detergente limpios, tapitas plásticas.', 'Bolsas plásticas con grasa, envases químicos o aceite, tecnopor, sorbetes.', 'Vacía el líquido, enjuaga brevemente, aplasta y coloca la tapa.', 1.500),
('papel', 'Papel y Cartón', 'Cajas, cartulinas, cuadernos usados y periódicos', 'Cajas de cartón desarmadas, papel bond, cuadernos, periódicos, revistas limpias.', 'Papel higiénico, servilletas usadas, cajas de pizza con grasa, plastificados.', 'Mantén seco, retira grapas o espirales y ata en atados planos.', 0.900),
('vidrio', 'Vidrio Hueco', 'Botellas, frascos de conserva y envases de vidrio', 'Botellas de bebidas, frascos de café, mermelada y conservas.', 'Vidrio de ventana roto, focos, fluorescentes, espejos, cerámica o loza.', 'Enjuaga el interior, retira tapa metálica y traslada sin quebrar.', 0.350),
('metal', 'Metales y Latas', 'Latas de hojalata, conservas, aluminio y chatarra menor', 'Latas de leche, atún, conservas, latas de aluminio, tapas metálicas.', 'Latas con pintura o tóxicos, aerosoles con gas residual, pilas y baterías.', 'Lava para eliminar restos de comida y aplasta las latas de aluminio.', 2.100),
('raee', 'RAEE (Aparatos Menores)', 'Cargadores, teclados, cables, pequeños electrodomésticos', 'Cables en desuso, cargadores, teclados, mouses, celulares dados de baja.', 'Fluorescentes partidos, baterías hinchadas de litio, pantallas rotas con fugas.', 'Desconecta, no desarmes los circuitos y entrega en puntos especializados.', 3.200)
ON CONFLICT (id) DO NOTHING;

-- Contraseña de demostración para las 3 cuentas sintéticas: eco2026huancayo
-- Hash bcryptjs (10 rounds) generado para entorno de pruebas
INSERT INTO usuarios (nombre, email, password_hash, rol, zona, consentimiento_datos, fecha_consentimiento) VALUES
('Administrador EcoRed (Demo)', 'admin@example.com', '$2a$10$f4pS7NcAzOPvJQpzLj6iFuKLoyuIDRct4MoAk5Ggt0QecjtuNiKNK', 'admin', 'El Tambo', TRUE, NOW()),
('Responsable Punto Acopio (Demo)', 'reciclador@example.com', '$2a$10$f4pS7NcAzOPvJQpzLj6iFuKLoyuIDRct4MoAk5Ggt0QecjtuNiKNK', 'reciclador', 'El Tambo', TRUE, NOW()),
('Ciudadano Piloto (Demo)', 'ciudadano@example.com', '$2a$10$f4pS7NcAzOPvJQpzLj6iFuKLoyuIDRct4MoAk5Ggt0QecjtuNiKNK', 'ciudadano', 'El Tambo', TRUE, NOW())
ON CONFLICT (email) DO NOTHING;

INSERT INTO puntos_acopio (id, nombre, tipo, zona, direccion, referencia, horario, telefono, responsable, fuente_publica, descripcion, estado, fecha_ultima_verificacion, lat, lng) VALUES
(1, 'MAR S.R.L. – Planta La Cantuta', 'Empresa Operadora (EO-RS-0004-18-110106)', 'El Tambo', 'Av. La Cantuta N.° 857', 'Sector La Cantuta, El Tambo (RUC 20486952998)', 'Lunes a Sábado · 8:00 a 17:00', 'Consultar canal institucional', 'MAR S.R.L.', 'Registro Autoritativo EO-RS MINAM / PEI MPH 2024–2029', 'Operador formalizado para recolección, transporte y comercialización de papel, cartón, plásticos y chatarra.', 'ver', '2026-12-01', -12.0497, -75.2220),
(2, 'MAR S.R.L. – Acopio Av. Ferrocarril', 'Comercializador / EO-RS Autorizado', 'El Tambo', 'Av. Ferrocarril N.° 3010', 'Eje Av. Ferrocarril, El Tambo', 'Lunes a Sábado · 8:30 a 17:00', 'Consultar canal institucional', 'MAR S.R.L.', 'Directorio público MAR S.R.L. / MINAM', 'Sede operativa de acopio y valorización de residuos inorgánicos aprovechables.', 'ver', '2026-12-01', -12.0458, -75.2195),
(3, 'Asociación de Recicladores Los Indestructibles de R.S. de El Tambo', 'Asociación Formalizada', 'El Tambo', 'Pj. Meza N.° 109, Sector 15', 'Pasando el campo deportivo, antes del Puente Breña (RUC 20602185185)', 'Lunes a Sábado · 8:00 a 16:30', 'Consultar canal institucional', 'Asociación Los Indestructibles de R.S. de El Tambo', 'Padrón público SUNAT / Programas MDT El Tambo', 'Asociación de recicladores formalizados para plásticos, cartón, papel y metales.', 'ver', '2026-12-02', -12.0542, -75.2248),
(4, 'Estación de Reciclaje Plaza Vea Huancayo (#ReciclaConsciente)', 'Estación de Reciclaje Comercial', 'Huancayo Centro', 'Av. Ferrocarril N.° 1035', 'Estacionamiento Real Plaza / Plaza Vea', 'Lunes a Domingo · 9:00 a 21:00', 'Consultar canal institucional', 'Programa #ReciclaConsciente (Supermercados Peruanos)', 'Portal oficial Recicla Consciente', 'Módulo ciudadano para papel, cartón y envases plásticos limpios y secos.', 'ver', '2026-12-02', -12.0679, -75.2072),
(5, 'Punto RAEE Real Plaza Huancayo (Módulo Claro LS-01)', 'Punto Especializado RAEE', 'Huancayo Centro', 'Cruce Av. Giráldez y Av. Ferrocarril (Local LS-01)', 'Interior Real Plaza Huancayo', 'Lunes a Domingo · 10:00 a 21:00', 'Consultar canal institucional', 'Centro de Atención autorizado / Campañas RAEE', 'Puntos RAEE MINAM / Directorio Real Plaza', 'Contenedor autorizado para celulares en desuso, cargadores y cables.', 'ver', '2026-12-03', -12.0672, -75.2068),
(6, 'Puntos Ecológicos UNCP – Ciudad Universitaria', 'Módulo Universitario', 'El Tambo', 'Av. Mariscal Castilla N.° 3909', 'Campus principal UNCP, El Tambo', 'Lunes a Viernes · 8:00 a 18:00', 'Consultar canal institucional', 'Gestión Ambiental Universitaria – UNCP', 'Portal institucional UNCP (uncp.edu.pe)', 'Estaciones diferenciadas para plásticos, papel, cartón, vidrio y metales.', 'ver', '2026-12-03', -12.0392, -75.2289),
(7, 'MDT El Tambo – Gestión Ambiental / ECOtrueque', 'Punto Limpio Municipal', 'El Tambo', 'Av. Mariscal Castilla N.° 1920', 'Sede MDT El Tambo / Jornadas en Parque Bolognesi', 'Lunes a Viernes · 8:00 a 16:30', 'Consultar canal institucional', 'Subgerencia de Gestión Ambiental – MDT El Tambo', 'Portal gob.pe / munieltambo.gob.pe', 'Articula 35 puntos estratégicos de recolección selectiva y campañas ECOtrueque.', 'ver', '2026-12-04', -12.0518, -75.2162),
(8, 'MPH – Programa Recicla Huancayo (Plaza Huamanmarca)', 'Programa Municipal / Rutas Selectivas', 'Huancayo Centro', 'Calle Real s/n, Plaza Huamanmarca', 'Centro cívico de Huancayo (19 rutas selectivas)', 'Campañas programadas y rutas L–S', 'Consultar canal institucional', 'Gerencia de Servicios Públicos – MPH', 'Resolución de Alcaldía N.° 400-2025-MPH/A y gob.pe', 'Programa Recicla Huancayo 2025–2029 con jornadas y rutas selectivas urbanas.', 'ver', '2026-12-04', -12.0685, -75.2102),
(9, 'Municipalidad de Chilca – Chilca Recicla y Transforma', 'Punto Municipal / Asociación Aliada', 'Chilca', 'Parque Abel Martínez / Jr. Huancavelica N.° 606', 'Espacio de acopio junto a Asoc. María Auxiliadora', 'Jornadas Eco-Canje y rutas M–S', 'Consultar canal institucional', 'Subgerencia de Servicios Públicos – MD Chilca', 'munichilca.gob.pe / Agencia Andina', 'Acopio articulado mediante Chilca Sí Recicla y Eco-Canje.', 'ver', '2026-12-04', -12.0835, -75.2064),
(10, 'Asociación de Recicladores Mundo Saludable', 'Asociación en Verificación de Campo', 'Huancayo Centro', 'Zona Piura (Código Plus WQHG+V7R)', 'Sector Piura, Huancayo', 'Por confirmar en campo', 'Consultar canal institucional', 'Asociación de Recicladores Mundo Saludable', 'Referencia cartográfica pública / Inventario EcoRed (M02)', 'Candidato pendiente de confirmación presencial de horario.', 'pen', NULL, -12.0728, -75.2243)
ON CONFLICT (id) DO NOTHING;

SELECT setval('puntos_acopio_id_seq', GREATEST((SELECT MAX(id) FROM puntos_acopio), 1));

INSERT INTO punto_material (punto_id, material_id) VALUES
(1, 'pet'), (1, 'papel'), (1, 'metal'),
(2, 'pet'), (2, 'papel'), (2, 'metal'),
(3, 'pet'), (3, 'papel'), (3, 'metal'),
(4, 'pet'), (4, 'papel'),
(5, 'raee'),
(6, 'pet'), (6, 'papel'), (6, 'vidrio'), (6, 'metal'),
(7, 'pet'), (7, 'papel'), (7, 'vidrio'), (7, 'metal'),
(8, 'pet'), (8, 'papel'), (8, 'vidrio'), (8, 'metal'),
(9, 'pet'), (9, 'papel'), (9, 'metal'),
(10, 'pet'), (10, 'papel'), (10, 'vidrio')
ON CONFLICT DO NOTHING;
