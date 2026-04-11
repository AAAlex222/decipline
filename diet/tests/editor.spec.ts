import { expect, test } from '@playwright/test'

test('editor can create a new habit and land on detail', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('home-fab').click()

  await expect(page.getByTestId('habit-editor-page')).toBeVisible()

  await page.getByTestId('habit-editor-name-input').locator('input').fill('测试目标')
  await page.getByTestId('habit-editor-save').click()

  await expect(page.getByTestId('habit-detail-page')).toBeVisible()
  await expect(page.getByTestId('habit-detail-page').locator('.habit-detail__name')).toHaveText('测试目标')
})
