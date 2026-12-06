import 'dotenv/config'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import { pool } from '../src/config/db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

async function run() {
  const schema = await fs.readFile(path.join(__dirname, 'schema.sql'), 'utf8')
  const seed = await fs.readFile(path.join(__dirname, 'seed.sql'), 'utf8')
  await pool.query(schema)
  await pool.query(seed)

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  const adminPass = process.env.ADMIN_PASSWORD
  if (adminEmail && adminPass && adminPass.length >= 12) {
    const adminHash = await bcrypt.hash(adminPass, 10)
    await pool.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol, zona, consentimiento_datos, fecha_consentimiento)
       VALUES ('Administrador EcoRed', $1, $2, 'admin', 'Huancayo Centro', TRUE, NOW())
       ON CONFLICT (email) DO NOTHING`,
      [adminEmail, adminHash]
    )
    console.log('Administrador inicial garantizado en PostgreSQL.')
  }

  const demoPass = process.env.SEED_DEMO_PASSWORD
  if (demoPass && demoPass.length >= 8) {
    const hash = await bcrypt.hash(demoPass, 10)
    const cuentas = [
      ['Administrador EcoRed (Demo)', 'admin@example.com', 'admin'],
      ['Responsable Punto Acopio (Demo)', 'reciclador@example.com', 'reciclador'],
      ['Ciudadano Piloto (Demo)', 'ciudadano@example.com', 'ciudadano']
    ]
    for (const [nombre, email, rol] of cuentas) {
      await pool.query(
        `INSERT INTO usuarios (nombre, email, password_hash, rol, zona, consentimiento_datos, fecha_consentimiento)
         VALUES ($1, $2, $3, $4, 'El Tambo', TRUE, NOW())
         ON CONFLICT (email) DO NOTHING`,
        [nombre, email, hash, rol]
      )
    }
    await pool.query(
      `UPDATE puntos_acopio
       SET responsable_usuario_id = (SELECT id FROM usuarios WHERE email = 'reciclador@example.com')
       WHERE id = 1 AND responsable_usuario_id IS NULL`
    )
    console.log('Cuentas sintéticas dev/CI sembradas en PostgreSQL.')
  }

  console.log('Esquema y catálogo público aplicados correctamente en PostgreSQL.')
  await pool.end()
}

run().catch((err) => {
  console.error('Error inicializando base de datos:', err)
  process.exit(1)
})
