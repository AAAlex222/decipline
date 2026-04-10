import { expect, test } from '@playwright/test'

test('home habit row opens the detail page', async ({ page }) => {
  await page.goto('/')

  await page.getByTestId('habit-row-h-read').click()

  await expect(page.getByTestId('habit-detail-page')).toBeVisible()
  await expect(page.getByText('今日调整')).toBeVisible()
  await expect(page.getByText('提醒设置')).toBeVisible()
})
