import assert from 'node:assert/strict'

const BASE = process.env.API_BASE_URL || 'http://127.0.0.1:4001/api'
const DEMO_PASS = process.env.SEED_DEMO_PASSWORD
if (!DEMO_PASS) {
  throw new Error('Definir SEED_DEMO_PASSWORD en el entorno de pruebas antes de ejecutar test:api.')
}
if (process.env.ECORED_API_TEST_ALLOW_WRITE !== '1') {
  throw new Error('test:api muta la BD destino; definir ECORED_API_TEST_ALLOW_WRITE=1 solo contra una BD de pruebas.')
}

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(opts.headers || {})
    }
  })
  const body = await res.json().catch(() => ({}))
  return { status: res.status, body }
}

async function run() {
  // 1. Health check
  let r = await req('/health')
  assert.equal(r.status, 200)
  assert.equal(r.body.database, 'connected')
  console.log('1. GET /api/health -> 200 connected')

  // 2. Materiales
  r = await req('/materials')
  assert.equal(r.status, 200)
  assert.equal(r.body.length, 5)
  console.log('2. GET /api/materials -> 200 (5 materiales)')

  // 3. Puntos y filtros
  r = await req('/points')
  assert.equal(r.status, 200)
  assert.equal(r.body.length, 10)
  const rf = await req('/points?materialId=pet&zona=El+Tambo')
  assert.equal(rf.status, 200)
  assert.ok(rf.body.length >= 1)
  assert.ok(rf.body.every((p) => p.zona === 'El Tambo' && p.materiales.includes('pet')))
  console.log(`3. GET /api/points y filtros -> 200 (${r.body.length} / ${rf.body.length})`)

  // 4. Ficha detalle
  r = await req('/points/1')
  assert.equal(r.status, 200)
  assert.equal(r.body.id, 1)
  assert.ok(Array.isArray(r.body.resenas))
  console.log('4. GET /api/points/1 -> 200')

  // 5. Login válido (admin, reciclador) e inválido (401)
  const rBad = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@example.com', password: 'clave_incorrecta_xyz' })
  })
  assert.equal(rBad.status, 401)

  const rAdm = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'admin@example.com', password: DEMO_PASS })
  })
  assert.equal(rAdm.status, 200)
  assert.ok(rAdm.body.token)
  const adminToken = rAdm.body.token

  const rRec = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'reciclador@example.com', password: DEMO_PASS })
  })
  assert.equal(rRec.status, 200)
  const recToken = rRec.body.token
  console.log('5. POST /api/auth/login (valid=200, invalid=401) -> OK')

  // 6. Registro: exige consentimiento y fuerza rol 'ciudadano' (anti-escalamiento)
  const rNoConsent = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      nombre: 'Test SinConsentimiento',
      email: 'noconsent@example.com',
      password: 'password123',
      consentimientoDatos: false
    })
  })
  assert.equal(rNoConsent.status, 400)

  const rReg = await req('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      nombre: 'Prueba PG',
      email: `ciudadano.test.${Date.now()}@example.com`,
      password: 'password123',
      zona: 'El Tambo',
      rol: 'reciclador', // intento de escalamiento que debe ignorarse
      consentimientoDatos: true
    })
  })
  assert.equal(rReg.status, 201)
  assert.equal(rReg.body.usuario.rol, 'ciudadano')
  const ciuToken = rReg.body.token
  console.log('6. POST /api/auth/register (consentimiento=true -> 201 rol=ciudadano, false -> 400) -> OK')

  // 7. RBAC admin/metrics
  const rForb = await req('/admin/metrics', { headers: { Authorization: `Bearer ${ciuToken}` } })
  assert.equal(rForb.status, 403)
  const rMet = await req('/admin/metrics', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rMet.status, 200)
  assert.equal(rMet.body.puntos.activos, 10)
  assert.ok(rMet.body.puntos.verificados_vigentes >= 8)
  console.log('7. GET /api/admin/metrics RBAC (ciudadano=403, admin=200) -> OK')

  // 8. Reportes: requiere auth (401), crea reporte (201) y bloquea duplicado abierto (409)
  const rRepNoAuth = await req('/reports', {
    method: 'POST',
    body: JSON.stringify({ puntoId: 1, motivo: 'Sin sesion', detalle: 'Debe fallar' })
  })
  assert.equal(rRepNoAuth.status, 401)

  const rRep = await req('/reports', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ puntoId: 1, motivo: 'Horario test', detalle: 'Prueba integracion PG' })
  })
  assert.equal(rRep.status, 201)

  const rRepDup = await req('/reports', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ puntoId: 1, motivo: 'Otro intento', detalle: 'Duplicado' })
  })
  assert.equal(rRepDup.status, 409)

  const rP1Rep = await req('/points/1')
  assert.equal(rP1Rep.body.estado, 'rep')
  console.log('8. POST /api/reports (unauth=401, ok=201, dup=409) -> OK')

  // 9. Escalada horizontal bloqueada: reciclador solo edita su punto asignado (id=1), no id=2
  const rPatchOther = await req('/points/2', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${recToken}` },
    body: JSON.stringify({ horario: 'Intento ajeno' })
  })
  assert.equal(rPatchOther.status, 403)

  const rPatchOwn = await req('/points/1', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${recToken}` },
    body: JSON.stringify({ horario: 'Lunes a Sabado 08:30-17:30' })
  })
  assert.equal(rPatchOwn.status, 200)
  assert.equal(rPatchOwn.body.estado, 'pen')
  assert.equal(rPatchOwn.body.moderacionPendiente, true)
  console.log('9. PATCH /api/points/:id propiedad reciclador (ajeno=403, propio=200 pen) -> OK')

  // 10. Admin verifica punto (fix 42P08) y cierra reportes pendientes
  const rStat = await req('/points/1/status', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ estado: 'ver' })
  })
  assert.equal(rStat.status, 200)
  assert.equal(rStat.body.estado, 'ver')

  const rAdmRep = await req('/admin/reports', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rAdmRep.status, 200)
  assert.ok(rAdmRep.body.every((x) => x.puntoId !== 1))
  console.log('10. PATCH /api/points/1/status (admin=ver) -> OK')

  // 10b. Cerrar reporte en admin restaura estado del punto desde 'rep' a 'ver' cuando no quedan pendientes
  const rRep2 = await req('/reports', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ puntoId: 2, motivo: 'Verificacion cierre', detalle: 'Prueba restauracion estado' })
  })
  assert.equal(rRep2.status, 201)

  const rAdmRep2 = await req('/admin/reports', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rAdmRep2.status, 200)
  const repPunto2 = rAdmRep2.body.find((x) => x.puntoId === 2)
  assert.ok(repPunto2)

  const rClose2 = await req(`/admin/reports/${repPunto2.id}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` }
  })
  assert.equal(rClose2.status, 200)
  assert.equal(rClose2.body.puntoEstado, 'ver')

  const rP2 = await req('/points/2')
  assert.equal(rP2.status, 200)
  assert.equal(rP2.body.estado, 'ver')
  console.log('10b. PATCH /api/admin/reports/:id auto-restaura punto 2 (rep -> ver) -> OK')

  // 11. Entregas: valida compatibilidad punto_material (400 si punto 5 solo recibe raee) + registro válido (201)
  const rDelBadMat = await req('/deliveries', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ puntoId: 5, materialId: 'pet', kg: 2 })
  })
  assert.equal(rDelBadMat.status, 400)

  const rDel = await req('/deliveries', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ puntoId: 1, materialId: 'pet', kg: 4 })
  })
  assert.equal(rDel.status, 201)
  assert.ok(Math.abs(rDel.body.co2EvitadoKg - 6) < 0.01)

  const rMine = await req('/deliveries/mine', { headers: { Authorization: `Bearer ${ciuToken}` } })
  assert.equal(rMine.status, 200)
  assert.equal(rMine.body.length, 1)
  assert.equal(rMine.body[0].kg, 4)
  console.log('11. POST /api/deliveries (incompatible=400, valido=201) & GET /mine -> OK')

  // 11b. Vistas por rol y gestión de usuarios/roles (entregas red, admin entregas y cambio de rol)
  const rNetForb = await req('/deliveries/network', { headers: { Authorization: `Bearer ${ciuToken}` } })
  assert.equal(rNetForb.status, 403)

  const rNetRec = await req('/deliveries/network', { headers: { Authorization: `Bearer ${recToken}` } })
  assert.equal(rNetRec.status, 200)
  assert.ok(rNetRec.body.resumen && typeof rNetRec.body.resumen.totalEntregas === 'number')
  assert.ok(Array.isArray(rNetRec.body.entregas))
  assert.ok(rNetRec.body.entregas.every((e) => !('usuarioNombre' in e) && !('email' in e)))

  const rNetAdm = await req('/deliveries/network', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rNetAdm.status, 200)

  const rAdmDelForb = await req('/admin/deliveries', { headers: { Authorization: `Bearer ${ciuToken}` } })
  assert.equal(rAdmDelForb.status, 403)

  const rAdmDel = await req('/admin/deliveries', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rAdmDel.status, 200)
  assert.ok(Array.isArray(rAdmDel.body) && rAdmDel.body.length >= 1)

  const rUsersForb = await req('/admin/users', { headers: { Authorization: `Bearer ${ciuToken}` } })
  assert.equal(rUsersForb.status, 403)

  const rUsers = await req('/admin/users', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rUsers.status, 200)
  assert.ok(Array.isArray(rUsers.body) && rUsers.body.length >= 1)
  assert.ok(rUsers.body.every((u) => !('password_hash' in u) && !('passwordHash' in u)))

  const targetUserId = rReg.body.usuario.id
  const rPromRec = await req(`/admin/users/${targetUserId}/role`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ rol: 'reciclador' })
  })
  assert.equal(rPromRec.status, 200)
  assert.equal(rPromRec.body.rol, 'reciclador')

  const rRevCiu = await req(`/admin/users/${targetUserId}/role`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ rol: 'ciudadano' })
  })
  assert.equal(rRevCiu.status, 200)
  assert.equal(rRevCiu.body.rol, 'ciudadano')

  const rSelfRole = await req(`/admin/users/${rAdm.body.usuario.id}/role`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ rol: 'reciclador' })
  })
  assert.equal(rSelfRole.status, 400)

  const rBiForb = await req('/admin/bi', { headers: { Authorization: `Bearer ${ciuToken}` } })
  assert.equal(rBiForb.status, 403)

  const rBi = await req('/admin/bi', { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(rBi.status, 200)
  assert.ok(rBi.body.resumen && rBi.body.resumen.entregasEfectivas >= 1)
  assert.ok(Array.isArray(rBi.body.porMaterial) && rBi.body.porMaterial.length === 5)
  assert.ok(Array.isArray(rBi.body.porPunto) && rBi.body.porPunto.length >= 1)
  const sumaKgPuntos = rBi.body.porPunto.reduce((acc, p) => acc + p.kg, 0)
  assert.ok(Math.abs(sumaKgPuntos - rBi.body.resumen.kgEfectivos) < 0.05)
  console.log('11b. GET /deliveries/network, /admin/deliveries, /admin/users, /admin/bi & PATCH /role -> OK')

  // 12. Reseñas: autor anonimizado (Ley 29733)
  const rRev = await req('/points/1/reviews', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ rating: 5, comentario: 'Prueba de integracion con PostgreSQL' })
  })
  assert.equal(rRev.status, 201)
  assert.equal(rRev.body.usuario, 'Prueba P.')

  const rDetRev = await req('/points/1')
  assert.equal(rDetRev.status, 200)
  assert.ok(rDetRev.body.resenas.some((x) => x.comentario === 'Prueba de integracion con PostgreSQL'))
  console.log('12. POST /api/points/1/reviews (autor anonimizado "Prueba P.") -> OK')

  // 12b. Deduplicación diaria de reseñas por usuario y punto (H15 -> 429)
  const rRevDup = await req('/points/1/reviews', {
    method: 'POST',
    headers: { Authorization: `Bearer ${ciuToken}` },
    body: JSON.stringify({ rating: 4, comentario: 'Segundo intento el mismo dia' })
  })
  assert.equal(rRevDup.status, 429)
  console.log('12b. POST /api/points/1/reviews repetido el mismo dia -> 429 OK')

  // 13. Rate limit en login tras 15 fallos (H5 -> 429)
  const bruteEmail = `bruteforce.${Date.now()}@example.com`
  for (let i = 0; i < 15; i++) {
    const rTry = await req('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: bruteEmail, password: 'clave_erronea_bruteforce' })
    })
    assert.equal(rTry.status, 401)
  }
  const rLocked = await req('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: bruteEmail, password: 'clave_erronea_bruteforce' })
  })
  assert.equal(rLocked.status, 429)
  console.log('13. POST /api/auth/login rate limit (15x 401 -> 429) -> OK')

  console.log('ALL_API_POSTGRES_TESTS_PASSED')
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
