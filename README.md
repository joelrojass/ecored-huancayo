# EcoRed Huancayo

Plataforma web colaborativa (PWA) y API REST para identificar, ubicar y verificar puntos reales de acopio de residuos reciclables en Huancayo Metropolitano (El Tambo, Huancayo Centro y Chilca).

## Arquitectura del repositorio

```text
ecored-huancayo/
├─ frontend/                 React 18 + Vite + Tailwind CSS + Leaflet/OSM + PWA
├─ backend/                  Node.js + Express + PostgreSQL/PostGIS + Zod + JWT + Swagger
├─ tests/
│  ├─ unit/                  Pruebas unitarias con Vitest
│  └─ e2e/                   Pruebas E2E y accesibilidad (Playwright + axe-core)
└─ .github/workflows/ci.yml  Gate de calidad y escaneo de secretos (Gitleaks)
```

## Requisitos locales

- Node.js 20+ y npm
- PostgreSQL 16 (opcional en desarrollo local: el frontend cuenta con respaldo automático en `localStorage` cuando `VITE_API_URL` no está definida)

## Inicio rápido

```bash
# 1. Instalar dependencias de raíz, frontend y backend
npm install
npm --prefix frontend install
npm --prefix backend install

# 2. Compilar frontend y verificar sintaxis del backend
npm run build:frontend
npm run check:backend

# 3. Ejecutar pruebas unitarias y E2E
npm run test:unit
npx playwright install chromium
npm run test:e2e
npm run test:a11y
```

## Despliegue en nube ($0)

Consulta `backend/DEPLOY.md` para la configuración en **Vercel** (frontend), **Render** (API) y **Supabase** (PostgreSQL).
