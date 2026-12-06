import 'dotenv/config'
import pg from 'pg'

const { Pool } = pg

const isCloudDb =
  Boolean(process.env.DATABASE_URL?.includes('supabase')) ||
  Boolean(process.env.DATABASE_URL?.includes('neon.tech'))

// Control explícito de TLS: en Docker local DATABASE_SSL=false evita fallo SSL aunque NODE_ENV=production
const useSsl =
  process.env.DATABASE_SSL === 'true' ||
  (process.env.DATABASE_SSL !== 'false' && isCloudDb)

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSsl ? { rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== 'false' } : false
})

export async function query(text, params = []) {
  return pool.query(text, params)
}
