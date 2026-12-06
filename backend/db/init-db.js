import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('supabase') || process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false
})

async function run() {
  const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8')
  const seed = await fs.readFile(path.join(__dirname, 'seed.sql'), 'utf8')
  await pool.query(schema)
  await pool.query(seed)
  console.log('Esquema y semilla aplicados correctamente en PostgreSQL.')
  await pool.end()
}

run().catch((err) => {
  console.error('Error inicializando base de datos:', err)
  process.exit(1)
})
