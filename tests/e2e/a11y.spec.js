import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('Auditoría de accesibilidad básica (WCAG)', () => {
  for (const route of ['/?nobanner=1', '/guia']) {
    test(`Sin violaciones críticas en ${route}`, async ({ page }) => {
      await page.goto(route)
      const results = await new AxeBuilder({ page }).analyze()
      const critical = results.violations.filter((v) => v.impact === 'critical')
      expect(critical).toEqual([])
    })
  }
})
