import { expect, test } from '@playwright/test'

test('home renders grouped habits and can open editor', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByTestId('home-screen')).toBeVisible()
  await expect(page.getByText('健康')).toBeVisible()
  await expect(page.getByText('学习')).toBeVisible()

  await page.getByTestId('home-fab').click()

  await expect(page.getByTestId('habit-editor-page')).toBeVisible()
  await expect(page.getByTestId('habit-editor-save')).toBeVisible()
})
