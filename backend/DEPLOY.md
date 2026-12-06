# Despliegue gratuito de EcoRed Huancayo (Vercel + Render + Supabase)

## 1. Base de datos OLTP (Supabase Free)
1. Crear un proyecto gratuito en Supabase (`500 MB` PostgreSQL).
2. En **SQL Editor**, ejecutar primero `db/schema.sql` y luego `db/seed.sql`.
3. Copiar la cadena `DATABASE_URL` (Connection Pooling / Transaction o Direct con SSL) desde **Project Settings → Database**.

## 2. Backend REST (Render Free)
1. Subir la carpeta `ecored-api/` a GitHub (o seleccionarla como *Root Directory* en Render).
2. Crear un **Web Service** con `render.yaml` o manualmente:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
3. Configurar variables de entorno:
   - `DATABASE_URL`: cadena de Supabase.
   - `JWT_SECRET`: clave aleatoria segura.
   - `CORS_ORIGIN`: URL pública del frontend en Vercel (ej. `https://ecored-huancayo.vercel.app`).
4. Verificar documentación interactiva en `https://<tu-api>.onrender.com/api/docs` y salud en `/api/health`.
   - *Nota operativa:* En el plan gratuito de Render el servicio entra en reposo tras 15 minutos sin tráfico (~30 s de arranque en frío).

## 3. Frontend Web / PWA (Vercel Hobby)
1. Importar la carpeta `ecored/` en Vercel (`Root Directory: ecored`).
2. Configurar variable de entorno:
   - `VITE_API_URL=https://<tu-api>.onrender.com/api`
3. El archivo `ecored/vercel.json` resuelve el enrutamiento SPA de React Router.

## 4. Capa analítica OLAP (SQL Server + Power BI)
- El modelo relacional OLTP (`schema.sql`) alimenta los procesos ETL en **SQL Server Integration Services (SSIS)** hacia el Data Warehouse descrito en `datos_sinteticos/ecored_dw_sqlserver.sql` para su consumo en cubos multidimensionales, Reporting Services y Power BI.
