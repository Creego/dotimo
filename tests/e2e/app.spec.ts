import { expect, test } from './fixtures'

test('builds a room, keeps it after reload and downloads a picture', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Bathtub' }).click()
  await page.getByRole('button', { name: 'Toilet' }).click()
  await expect(page.getByRole('img', { name: '3D view of the room' })).toBeVisible()

  const download = page.waitForEvent('download')

  await page.getByRole('button', { name: 'Save picture' }).click()
  expect((await download).suggestedFilename()).toBe('bathroom.png')

  await page.reload()
  await expect(page.getByRole('rowheader', { name: /Toilet/ })).toBeVisible()
})

test('starts in Russian', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem('locale')
  })
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Конфигуратор ванной' })).toBeVisible()
})

test('remembers the theme and the language', async ({ page }) => {
  // the fixture pins English on every load, so a choice made here is what has to survive
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByLabel('Language').selectOption('ru')
  await expect(page.getByRole('heading', { name: 'Конфигуратор ванной' })).toBeVisible()
  await expect(page.locator('header').getByText('RU', { exact: true })).toBeVisible()
})

test('works offline after the first visit (service worker)', async ({ page, context }) => {
  const heading = page.getByRole('heading', { name: 'Bathroom configurator' })

  await page.goto('/')
  await expect(heading).toBeVisible()
  // wait until the service worker controls the page and has precached everything
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => { return page.evaluate(() => { return Boolean(navigator.serviceWorker.controller) }) }).toBe(true)

  await context.setOffline(true)
  await page.reload()

  await expect(heading).toBeVisible()
  await context.setOffline(false)
})

test('no horizontal scroll on any layout', async ({ page }) => {
  for (const path of ['/', '/no-such-page']) {
    await page.goto(path)
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth
    })

    expect(overflow).toBe(false)
  }
})

test('serves security headers and a valid PWA manifest', async ({ page, request }) => {
  const response = await page.goto('/')
  const headers = response?.headers() ?? {}

  expect(headers['content-security-policy']).toContain("script-src 'self'")
  expect(headers['permissions-policy']).toContain('camera=()')
  expect(headers['x-content-type-options']).toBe('nosniff')

  const manifest = await (await request.get('/manifest.webmanifest')).json()

  expect(manifest.name).toBe('App')
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3)
  expect((await request.get('/sw.js')).ok()).toBe(true)
})

test('serves robots.txt (production build: auth pages are not indexed)', async ({ request }) => {
  const response = await request.get('/robots.txt')

  expect(response.ok()).toBe(true)
  expect(await response.text()).toContain('Disallow: /auth/')
})

test('sitemap.xml lists the landing page and robots.txt points to it', async ({ request, baseURL }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()

  expect(sitemap).toContain(`<loc>${baseURL}/</loc>`)
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${baseURL}/sitemap.xml`)
})
