import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg

const isCloudHost =
  Boolean(process.env.DATABASE_URL?.includes('supabase')) ||
  Boolean(process.env.DATABASE_URL?.includes('neon.tech')) ||
  Boolean(process.env.DATABASE_URL?.includes('render.com'))

// Control explícito de TLS: en Docker local DATABASE_SSL=false evita fallo SSL aunque NODE_ENV=production
const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  (process.env.DATABASE_SSL !== 'false' && (process.env.NODE_ENV === 'production' || isCloudHost))

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' } : false
})

pool.on('error', (err) => {
  console.error('[db] Error inesperado en cliente idle de PostgreSQL:', err.message)
})

export async function query(text, params = []) {
  return pool.query(text, params)
}
