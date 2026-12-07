import { test, expect } from '@playwright/test'

const DEMO_PASS = process.env.SEED_DEMO_PASSWORD
if (!DEMO_PASS) {
  throw new Error('Definir SEED_DEMO_PASSWORD antes de ejecutar test:e2e:api.')
}

test.describe('Flujo E2E Full-Stack contra API + PostgreSQL', () => {
  test('Login real JWT como admin, carga puntos de Postgres y cierre de sesión bloquea /admin', async ({ page }) => {
    const pageErrors = []
    const httpErrors = []
    page.on('pageerror', (err) => pageErrors.push(err.message))
    page.on('response', (res) => {
      if (res.status() >= 400) {
        httpErrors.push(`${res.status()} ${res.url()}`)
      }
    })

    await page.goto('/login')
    await expect(page.getByRole('button', { name: 'Admin', exact: true })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Reciclador', exact: true })).toHaveCount(0)

    await page.locator('input[type="email"]').fill('admin@example.com')
    await page.locator('input[type="password"]').fill(DEMO_PASS)
    await page.getByRole('button', { name: 'Ingresar' }).click()

    await expect(page).toHaveURL(/\/admin/)
    await expect(page.getByRole('heading', { name: /Panel de Administración/i })).toBeVisible()
    await expect(page.getByText(/MAR S\.R\.L\. – Planta La Cantuta/i).first()).toBeVisible()

    const token = await page.evaluate(() => localStorage.getItem('ecored_token'))
    expect(token).toBeTruthy()
    expect(token.split('.')).toHaveLength(3)

    await page.goto('/cuenta')
    await page.getByRole('button', { name: /Cerrar Sesión/i }).click()
    await expect(page).toHaveURL(/\/$/)

    const tokenAfterLogout = await page.evaluate(() => localStorage.getItem('ecored_token'))
    expect(tokenAfterLogout).toBeNull()

    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: /Acceso restringido a administradores/i })).toBeVisible()

    expect(pageErrors).toEqual([])
    expect(httpErrors).toEqual([])
  })
})
