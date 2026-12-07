import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const backendFiles = [
  'backend/src/index.js',
  'backend/src/config/db.js',
  'backend/src/middleware/auth.js',
  'backend/src/services/mailer.js',
  'backend/src/routes/auth.js',
  'backend/src/routes/points.js',
  'backend/src/routes/materials.js',
  'backend/src/routes/reports.js',
  'backend/src/routes/deliveries.js',
  'backend/src/routes/admin.js',
  'backend/db/init-db.js'
]

const importFromRe = /\bfrom\s+['"](\.[^'"]+)['"]/g
const sideEffectImportRe = /^\s*import\s+['"](\.[^'"]+)['"]/gm

for (const relFile of backendFiles) {
  execFileSync(process.execPath, ['--check', relFile], { stdio: 'inherit' })
  const source = fs.readFileSync(relFile, 'utf8')
  const dir = path.dirname(relFile)
  for (const re of [importFromRe, sideEffectImportRe]) {
    re.lastIndex = 0
    for (const match of source.matchAll(re)) {
      const target = path.resolve(dir, match[1])
      if (!fs.existsSync(target)) {
        throw new Error(`Import relativo inexistente en ${relFile}: ${match[1]} -> ${target}`)
      }
    }
  }
  console.log('OK (sintaxis e imports):', relFile)
}
