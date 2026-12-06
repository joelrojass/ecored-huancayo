# EcoRed Huancayo · Frontend del MVP

Interfaz del MVP (sin backend) del proyecto *EcoRed Huancayo 2030* · Innovación Tecnológica, Ingeniería de Sistemas, UNCP.

## Stack (según el plan del proyecto)
React 18 + Vite · Tailwind CSS · Leaflet + OpenStreetMap · React Router.
Preparado para: API REST Node/Express (`src/services/api.js`), JWT, PostgreSQL/PostGIS.

## Ejecutar
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera /dist (desplegable en Vercel/Netlify)
```

## Pantallas y trazabilidad con el backlog
| Ruta | Pantalla | Historias |
|---|---|---|
| `/` | Inicio: buscador y accesos por material | US02, US09 |
| `/mapa` | Mapa Leaflet, filtros, tarjetas, "cerca de mí" | US01, US02, US04 |
| `/punto/:id` | Ficha de punto, coordinar, reportar | US03, US04, US10 |
| `/guia` | Guía de materiales y "¿dónde llevo…?" | US08, US09 |
| `/cuenta` | Login/registro con consentimiento, entregas, proponer punto | US05, US07, US11, US12 |
| `/admin` | Panel: KPIs, verificar puntos, reportes, estadísticas | US14, US15 |
| `/privacidad` | Política (borrador) | US07 |

## Estructura
```
src/
  components/  Layout, MapaLeaflet, PuntoCard, ReporteModal, Ui
  pages/       Inicio, Mapa, PuntoDetalle, Guia, Cuenta, Admin, Privacidad
  context/     AppContext (estado simulado en memoria)
  data/        puntos y materiales de EJEMPLO
  services/    api.js (stub para el backend)
docs/referencias/  imágenes de referencia de diseño
```

## Notas
- Los puntos son **datos de ejemplo**, no reales. Reemplazar con la API tras el mapeo de campo.
- Login, reportes y entregas son simulados (se pierden al recargar).
- Referencias: imagen 1 para formas y estructura móvil; imagen 2 para la paleta verde oscuro. No se usan en la interfaz.
- Pendiente: PWA (service worker), pruebas (Vitest), conexión al backend.
