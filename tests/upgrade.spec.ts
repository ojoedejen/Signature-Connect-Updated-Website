import { test, expect } from '@playwright/test'
test('a service outage still offers local prices and direct customer care', async ({
  page,
}) => {
  await page.route('**/api/chat', (route) => route.fulfill({ status: 503 }))
  await page.goto('/')
  await page.getByRole('button', { name: 'Open chat', exact: true }).click()
  const dialog = page.locator('dialog')
  await expect(dialog.getByRole('status')).toContainText(
    'Saving is unconfirmed',
  )
  await dialog.getByRole('button', { name: 'Prices', exact: true }).click()
  await expect(dialog.getByRole('log')).toContainText('9,600')
  await expect(
    dialog.getByRole('link', { name: /customer care on WhatsApp/ }),
  ).toHaveAttribute('href', 'https://wa.me/23276340991')
})
test('upgrade conversation is visible only in the signed-in staff inbox', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open chat', exact: true }).click()
  const dialog = page.locator('dialog')
  await dialog
    .getByLabel('Message', { exact: true })
    .fill('I am interested in upgrading to Nex Plus')
  await dialog.getByRole('button', { name: 'Send message' }).click()
  await expect(dialog.locator('.chat-answer').last()).toContainText(
    'upgrade options',
  )
  await expect(dialog.locator('.chat-answer').last()).toContainText('80 Mbps')
  await expect(
    dialog.getByRole('button', { name: 'Send enquiry', exact: true }),
  ).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Open chat', exact: true }).click()
  await expect(dialog.getByRole('log')).toContainText('interested in upgrading')
  await page.goto('/staff')
  await expect(page.locator('body')).not.toContainText('Upgrade interests')
  await page.getByLabel('Username').fill('qa')
  await page.getByLabel('Password').fill(process.env.TEST_PASS!)
  await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  const interest = page.locator('section[aria-labelledby="upgrades-title"]')
  await expect(interest).toContainText('Nex Plus')
  await interest.getByRole('link', { name: 'Visitor · Nex Plus' }).click()
  await expect(page.locator('main')).toContainText(
    'I am interested in upgrading to Nex Plus',
  )
  await expect(page.locator('main')).toContainText('No alert triggered')
})
