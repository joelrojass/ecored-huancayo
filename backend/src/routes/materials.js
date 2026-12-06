import { Router } from 'express'
import { query } from '../config/db.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const { rows } = await query(
      `SELECT id, nombre, subtitulo, que_si AS si, que_no AS no, preparacion AS prep, co2_factor::float AS "co2Factor"
       FROM materiales
       ORDER BY id ASC`
    )
    return res.json(rows)
  } catch (err) {
    return next(err)
  }
})

export default router
