import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const routes = [
  '/',
  '/plans',
  '/business',
  '/services',
  '/support',
  '/knowledge-base',
  '/coverage',
  '/payment',
  '/about',
  '/network-status',
  '/speed-test',
]
test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (
      url.hostname === '127.0.0.1' ||
      (url.hostname.endsWith('.supabase.co') && route.request().resourceType() === 'image')
    )
      return route.continue()
    return route.abort()
  })
})

for (const width of [360, 768, 1440])
  test('public pages at ' + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width === 360 ? 800 : 960 })
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    for (const path of routes) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' })
      expect(response?.status()).toBe(200)
      await page.evaluate(async () => {
        await document.fonts.ready
      })
      const body = await page.locator('body').innerText()
      expect(body).not.toMatch(/\b(15|30|50) Mbps|\(shared\)|PMP|Vultme|NLe 7,500/i)
      await expect(page.getByRole('button', { name: 'Open chat' })).toBeVisible()
      await expect(page.locator('footer a[href="tel:*715*901%23"]')).toHaveCount(1)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      )
      if (overflow > 0)
        console.log(
          path,
          width,
          await page.evaluate(() =>
            Array.from(document.querySelectorAll('*'))
              .filter((el) => el.getBoundingClientRect().right > innerWidth + 2)
              .slice(-6)
              .map((el) => el.outerHTML.slice(0, 150)),
          ),
        )
      expect.soft(overflow, path).toBeLessThanOrEqual(1)
      if (path === '/') {
        await page
          .locator('header img, #top img')
          .evaluateAll((images) => Promise.all(images.map((img) => (img as HTMLImageElement).decode())))
        const banner = page.locator('#top > div').first()
        await expect(banner).toHaveCSS('background-image', /signature-hero\.webp/)
        await expect(banner).toHaveCSS('filter', 'none')
        await expect(banner).toHaveCSS('background-size', '100% auto')
        expect(
          await page.evaluate(async () => {
            const photo = new Image()
            photo.src = '/signature-hero.webp'
            await photo.decode()
            return [photo.naturalWidth, photo.naturalHeight]
          }),
        ).toEqual([1672, 941])
        await page.waitForTimeout(450)
        await page.screenshot({ path: testInfo.outputPath('home.png') })
        console.log(
          'image state',
          width,
          await page.evaluate(() => Array.from(document.images).map((i) => [i.alt, i.naturalWidth])),
        )
        if (width < 1024) {
          await page.getByLabel('Open menu').click()
          await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
          await page.getByLabel('Close menu').click()
        }
        await expect(page.locator('#pricing article')).toHaveCount(6)
        await expect(page.locator('#starlink')).not.toContainText('Mbps')
        await expect(page.locator('#flexible-options')).toContainText('3-day free trial')
        await page.locator('#pricing').scrollIntoViewIfNeeded()
        await page.waitForTimeout(400)
        await page.screenshot({ path: testInfo.outputPath('plans.png') })
        await page.getByLabel('Open chat').click()
        await page.getByRole('button', { name: 'Pay', exact: true }).click()
        await expect(page.locator('dialog a[href="tel:*715*901%23"]')).toBeVisible()
        await page.screenshot({ path: testInfo.outputPath('chat.png') })
        await page.keyboard.press('Escape')
        await expect(page.locator('dialog')).not.toBeVisible()
      }
      if (width === 1440) {
        await page.waitForTimeout(500)
        const audit = await new AxeBuilder({ page })
          .withRules(['color-contrast', 'button-name', 'link-name', 'label', 'image-alt'])
          .analyze()
        const failures = audit.violations.map((v) => [
          v.id,
          v.nodes.slice(0, 3).map((n) => [n.target, n.failureSummary]),
        ])
        expect.soft(failures, path).toEqual([])
      }
    }
    expect(errors).toEqual([])
  })

test('payment uses the catalogue and coverage prepares an enquiry', async ({ page }) => {
  await page.goto('/payment?plan=Nex%20Access&price=999&speed=15')
  await expect(page.locator('main')).toContainText('NLe 700')
  await expect(page.locator('main')).toContainText('25 Mbps')
  await expect(page.locator('main')).not.toContainText('999')
  await page.goto('/coverage')
  await page.locator('#location').fill('Hill Station')
  const request = page.waitForRequest('https://wa.me/**')
  await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
  expect((await request).url()).toContain('23276340991?text=')
})

test('chat, staff authentication and persisted handoff', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 760 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByLabel('Open chat').click()
  const dialog = page.locator('dialog')
  for (const [label, value] of [
    ['Packages', 'Nex Family'],
    ['Prices', '9,600'],
    ['Starlink', '12,500'],
    ['Pay', '*715*901#'],
    ['Pause Service', 'while away'],
  ]) {
    await dialog.getByRole('button', { name: label, exact: true }).click()
    await expect(dialog.locator('.chat-answer').last()).toContainText(value)
  }
  await dialog.getByRole('button', { name: 'Talk to Customer Care' }).click()
  await dialog.getByLabel(/^name$/i).fill('Test Visitor')
  await dialog.getByLabel(/^phone$/i).fill('00000000')
  await dialog.getByLabel(/^location$/i).fill('Test town')
  await dialog.locator('select').selectOption('Nex Family')
  await expect(dialog.getByLabel('Request (optional)')).toHaveValue(/pause/)
  await dialog.getByRole('button', { name: 'Request customer care' }).click()
  await expect(dialog.getByRole('log')).toContainText('request is saved')
  await page.reload()
  await page.getByLabel('Open chat').click()
  await expect(dialog.getByRole('log')).toContainText('request is saved')
  await dialog.getByRole('button', { name: 'New chat' }).click()
  await expect(dialog.getByRole('log')).not.toContainText('request is saved')
  await dialog.getByLabel('Message', { exact: true }).fill('How much is Nex Plus?')
  await dialog.getByRole('button', { name: 'Send message' }).click()
  await expect(dialog.getByRole('log')).toContainText('80 Mbps')
  await page.goto('/staff')
  await expect(page.locator('body')).not.toContainText('Test Visitor')
  await page.getByLabel('Username').fill('qa')
  await page.getByLabel('Password').fill('incorrect')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText('failed')
  await page.getByLabel('Username').fill('qa')
  await page.getByLabel('Password').fill(process.env.TEST_PASS!)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByText('Nex Family (1)').click()
  await page.getByText('Test Visitor').click()
  await expect(page.locator('main')).toContainText('not sent')
  await expect(page.locator('main')).toContainText('Please pause')
  await page.screenshot({ path: testInfo.outputPath('staff.png') })
  const detail = page.url()
  await page.getByText('Sign out').click()
  await expect(page.getByLabel('Password')).toBeVisible()
  await page.goto(detail)
  await expect(page.locator('body')).not.toContainText('Test Visitor')
})
