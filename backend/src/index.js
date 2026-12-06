import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import swaggerUi from 'swagger-ui-express'

import { query } from './config/db.js'
import authRoutes from './routes/auth.js'
import pointsRoutes from './routes/points.js'
import materialsRoutes from './routes/materials.js'
import reportsRoutes from './routes/reports.js'
import deliveriesRoutes from './routes/deliveries.js'
import adminRoutes from './routes/admin.js'

dotenv.config()

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const openapiDoc = JSON.parse(fs.readFileSync(path.join(__dirname, 'docs/openapi.json'), 'utf8'))

const app = express()
const PORT = Number(process.env.PORT || 4000)

app.use(helmet())
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*'
  })
)
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1')
    return res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() })
  } catch {
    return res.status(503).json({ status: 'degraded', database: 'disconnected' })
  }
})

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapiDoc))
app.use('/api/auth', authRoutes)
app.use('/api/points', pointsRoutes)
app.use('/api/materials', materialsRoutes)
app.use('/api/reports', reportsRoutes)
app.use('/api/deliveries', deliveriesRoutes)
app.use('/api/admin', adminRoutes)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor.' })
})

app.listen(PORT, () => {
  console.log(`EcoRed API escuchando en el puerto ${PORT}`)
})
