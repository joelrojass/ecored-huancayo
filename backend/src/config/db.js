import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const isCloud =
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.DATABASE_URL?.includes('supabase')) ||
  Boolean(process.env.DATABASE_URL?.includes('neon.tech'))

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isCloud ? { rejectUnauthorized: false } : false
})

export async function query(text, params = []) {
  return pool.query(text, params)
}
