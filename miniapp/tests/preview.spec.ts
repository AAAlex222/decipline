import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

test('capture home detail and editor previews', async ({ page }) => {
  const outputDir = path.join(process.cwd(), 'test-results', 'screenshots')
  fs.mkdirSync(outputDir, { recursive: true })

  await page.setViewportSize({ width: 390, height: 844 })

  await page.goto('/')
  await expect(page.getByTestId('home-screen')).toBeVisible()
  await page.screenshot({ path: path.join(outputDir, 'home.png'), fullPage: true })

  await page.getByTestId('habit-row-h-read').click()
  await expect(page.getByTestId('habit-detail-page')).toBeVisible()
  await page.screenshot({ path: path.join(outputDir, 'detail.png'), fullPage: true })
  await page.locator('.month-grid').scrollIntoViewIfNeeded()
  await page.locator('.month-grid').screenshot({ path: path.join(outputDir, 'month-grid.png') })

  await page.getByTestId('habit-detail-back').click()
  await expect(page.getByTestId('home-screen')).toBeVisible()

  const fab = page.getByTestId('home-fab')
  await fab.scrollIntoViewIfNeeded()
  await fab.click({ force: true })
  await expect(page.getByTestId('habit-editor-page')).toBeVisible()
  await page.screenshot({ path: path.join(outputDir, 'editor.png'), fullPage: true })
})
