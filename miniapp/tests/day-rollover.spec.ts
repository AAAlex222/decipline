import { expect, test } from '@playwright/test'

test('home and detail refresh automatically after day rollover', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-04-07T23:59:58') })

  await page.goto('/')

  await expect(page.getByTestId('habit-row-h-water')).toContainText('3/8 杯')

  await page.getByTestId('habit-row-h-water').click()

  await expect(page.getByTestId('habit-detail-page')).toBeVisible()
  await expect(page.getByText('今日 38%')).toBeVisible()

  await page.clock.fastForward(5_000)

  await expect(page.getByText('今日 0%')).toBeVisible()

  await page.getByTestId('habit-detail-back').click()

  await expect(page.getByTestId('home-screen')).toBeVisible()
  await expect(page.getByTestId('habit-row-h-water')).toContainText('0/8 杯')
})
