import { test, expect } from '@playwright/test'

test.describe('Flujos críticos EcoRed Huancayo', () => {
  test('Flujo 1: Inicio, cierre de bienvenida, mapa filtrado por PET y ficha con fuente pública', async ({ page }) => {
    const pageErrors = []
    const failedApiOrAssets = []
    page.on('pageerror', (err) => pageErrors.push(err.message))
    page.on('response', (res) => {
      const origin = new URL(page.url()).origin
      if (origin.startsWith('http') && res.url().startsWith(origin) && res.status() >= 400) {
        failedApiOrAssets.push(`${res.status()} ${res.url()}`)
      }
    })

    await page.goto('/')
    const modal = page.getByRole('dialog')
    await expect(modal).toBeVisible()
    await page.getByRole('button', { name: 'Comenzar a Explorar' }).click()
    await expect(modal).toBeHidden()

    await page.getByRole('link', { name: 'Explorar Puntos de Acopio' }).click()
    await expect(page).toHaveURL(/\/mapa/)

    await page.getByRole('button', { name: /Plástico PET y Rígido/i }).click()
    const cardHeading = page.getByRole('heading', { name: /MAR S\.R\.L\. – Planta La Cantuta/i }).first()
    await expect(cardHeading).toBeVisible()
    await cardHeading.click()

    await page.getByRole('button', { name: /Abrir ficha completa y coordinar/i }).click()
    await expect(page).toHaveURL(/\/punto\/1/)
    await expect(page.getByText(/Av\. La Cantuta N\.° 857/i)).toBeVisible()
    await expect(page.getByText(/Fuente de referencia:/i)).toBeVisible()

    expect(pageErrors).toEqual([])
    expect(failedApiOrAssets).toEqual([])
  })

  test('Flujo 2: Guía de separación, buscador "¿dónde llevo...?" y ficha metodológica CO₂', async ({ page }) => {
    await page.goto('/guia')
    const input = page.getByPlaceholder(/Escribe el objeto/i)
    await input.fill('botella')
    await expect(page.getByText(/Se clasifica como:/i)).toBeVisible()
    await expect(page.getByText(/Plástico PET y Rígido/i).first()).toBeVisible()

    await expect(page.getByRole('heading', { name: /Ficha Metodológica de Mitigación de CO₂ Equivalente/i })).toBeVisible()
    await expect(page.getByText(/U\.S\. EPA Waste Reduction Model \(WARM\)/i)).toBeVisible()
  })

  test('Flujo 3: Protección de /admin por rol, acceso rápido Admin y layout móvil sin overflow', async ({ page }) => {
    await page.goto('/admin')
    await expect(page.getByRole('heading', { name: /Acceso restringido a administradores/i })).toBeVisible()

    await page.getByRole('link', { name: /Iniciar sesión como Administrador/i }).click()
    await expect(page).toHaveURL(/\/login/)
    await page.getByRole('button', { name: 'Admin', exact: true }).click()

    await expect(page).toHaveURL(/\/admin/)
    await expect(page.getByRole('heading', { name: /Panel de Administración/i })).toBeVisible()
    await expect(page.getByText(/MAR S\.R\.L\. – Planta La Cantuta/i).first()).toBeVisible()

    await page.getByRole('button', { name: 'Analítica BI', exact: true }).click()
    await expect(page.getByRole('heading', { name: /Tablero Analítico de Recuperación/i })).toBeVisible()
    await expect(page.getByRole('heading', { name: /Desempeño por Punto de Acopio/i })).toBeVisible()

    await page.setViewportSize({ width: 390, height: 844 })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
    expect(overflow).toBe(false)
  })
})
