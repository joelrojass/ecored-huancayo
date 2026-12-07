# Despliegue gratuito de EcoRed Huancayo (Vercel + Render + Supabase)

## 1. Base de datos OLTP (Supabase Free)
1. Crear un proyecto gratuito en Supabase (`500 MB` PostgreSQL).
2. En **SQL Editor**, ejecutar primero `backend/db/schema.sql` y luego `backend/db/seed.sql` (o ejecutar `npm run db:schema` desde `backend/`).
3. Copiar la cadena `DATABASE_URL` (Connection Pooling / Transaction o Direct con SSL) desde **Project Settings → Database**.

## 2. Bootstrap de la cuenta administradora inicial
`seed.sql` solo carga el catálogo público y el registro público (`/api/auth/register`) crea cuentas con rol mínimo `ciudadano`. Para crear el primer administrador tras levantar la BD:
- **Producción / staging:** definir `DATABASE_URL`, `ADMIN_EMAIL` y `ADMIN_PASSWORD` (mínimo 12 caracteres) y ejecutar `npm run db:schema` dentro de `backend/` (en Docker: `docker compose exec api npm run db:schema`).
- **Desarrollo / CI:** definir `SEED_DEMO_PASSWORD` (mínimo 8 caracteres) y ejecutar `npm run db:schema` para crear las cuentas sintéticas `@example.com`.

## 3. Backend REST (Render Free)
1. Conectar este repositorio en Render seleccionando **`backend`** como *Root Directory* (donde vive `backend/render.yaml`).
2. Crear un **Web Service** con `render.yaml` o manualmente:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Configurar variables de entorno:
   - `DATABASE_URL`: cadena de Supabase o PostgreSQL gestionado.
   - `JWT_SECRET`: clave aleatoria segura (mínimo 16 caracteres, sin palabras de ejemplo).
   - `CORS_ORIGIN`: URL pública del frontend en Vercel (ej. `https://ecored-huancayo.vercel.app`).
   - *(Opcionales para envío de correos HTML vía Google Apps Script)*:
     - `MAIL_WEBHOOK_URL`: URL del Web App publicado desde Google Apps Script.
     - `MAIL_WEBHOOK_TOKEN`: token secreto compartido entre Render y el webhook de correo.
     - `APP_PUBLIC_URL`: URL pública base para los enlaces en correos (ej. `https://ecored-huancayo.vercel.app`).
4. Verificar documentación interactiva en `https://<tu-api>.onrender.com/api/docs` y salud en `/api/health`.
   - *Nota operativa:* En el plan gratuito de Render el servicio entra en reposo tras 15 minutos sin tráfico (~30 s de arranque en frío).

## 4. Frontend Web / PWA (Vercel Hobby)
1. Importar la carpeta `frontend/` en Vercel (`Root Directory: frontend`).
2. Configurar variable de entorno:
   - `VITE_API_URL=https://<tu-api>.onrender.com/api`
3. El archivo `frontend/vercel.json` resuelve el enrutamiento SPA de React Router.

## 5. Capa analítica OLAP (SQL Server + Power BI)
- El modelo relacional OLTP (`backend/db/schema.sql`) alimenta los procesos ETL en **SQL Server Integration Services (SSIS)** hacia el Data Warehouse descrito en `datos_sinteticos/ecored_dw_sqlserver.sql` para su consumo en cubos multidimensionales, Reporting Services y Power BI.
