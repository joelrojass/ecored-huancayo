import fs from 'node:fs'
import path from 'node:path'
import { describe, it, expect } from 'vitest'
import bcrypt from 'bcryptjs'
import { aplicarDegradacionVencidos } from '../../frontend/src/context/AppContext.jsx'
import { MATERIALES, METODOLOGIA_CO2 } from '../../frontend/src/data/materiales.js'
import { PUNTOS_DEMO } from '../../frontend/src/data/puntos.js'

function formatPE(dateObj) {
  const dd = String(dateObj.getDate()).padStart(2, '0')
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0')
  const yyyy = dateObj.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

describe('Reglas de negocio y datos EcoRed Huancayo', () => {
  it('FCE-B02: degrada automáticamente puntos verificados hace más de 30 días', () => {
    const hace45Dias = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000)
    const hace5Dias = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)

    const resultado = aplicarDegradacionVencidos([
      { id: 1, estado: 'ver', verificado: formatPE(hace45Dias) },
      { id: 2, estado: 'ver', verificado: formatPE(hace5Dias) },
      { id: 3, estado: 'rep', verificado: formatPE(hace45Dias) }
    ])

    expect(resultado[0].estado).toBe('pen')
    expect(resultado[0].vencidoVerificacion).toBe(true)
    expect(resultado[1].estado).toBe('ver')
    expect(resultado[1].vencidoVerificacion).toBe(false)
    expect(resultado[2].estado).toBe('rep')
  })

  it('FCE-B04: catálogo de materiales tiene factores CO2 positivos y metodología WARM documentada', () => {
    const keys = Object.keys(MATERIALES)
    expect(keys).toEqual(['pet', 'papel', 'vidrio', 'metal', 'raee'])
    for (const key of keys) {
      expect(MATERIALES[key].co2Factor).toBeGreaterThan(0)
    }
    expect(METODOLOGIA_CO2.fuente).toContain('WARM')
    expect(METODOLOGIA_CO2.unidad).toContain('CO₂')
  })

  it('FCE-B05: PUNTOS_DEMO contiene 10 puntos con coordenadas válidas en Huancayo y fuente pública', () => {
    expect(PUNTOS_DEMO).toHaveLength(10)
    for (const punto of PUNTOS_DEMO) {
      expect(punto.lat).toBeGreaterThan(-12.15)
      expect(punto.lat).toBeLessThan(-12.0)
      expect(punto.lng).toBeGreaterThan(-75.3)
      expect(punto.lng).toBeLessThan(-75.15)
      expect(punto.fuentePublica).toBeTruthy()
      expect(punto.materiales.length).toBeGreaterThan(0)
      expect(punto.telefono).not.toMatch(/\+51\s?9\d{2}/)
    }
  })

  it('Seguridad: el hash bcryptjs de backend/db/seed.sql corresponde a la clave de demo', async () => {
    const seedSql = fs.readFileSync(path.resolve(process.cwd(), 'backend/db/seed.sql'), 'utf8')
    const match = seedSql.match(/'admin@example\.com',\s*'([^']+)'/)
    expect(match).not.toBeNull()
    const ok = await bcrypt.compare('eco2026huancayo', match[1])
    expect(ok).toBe(true)
  })
})
