import { expect, type Page, test } from '@playwright/test'

const logIn = async (page: Page) => {
  await page.goto('/auth/login')
  await page.getByLabel('Email').fill('anna@example.com')
  await page.getByLabel('Password').fill('secret123')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 1 })).toBeVisible()
}

test('anonymous users are sent to login', async ({ page }) => {
  await page.goto('/projects')

  await expect(page).toHaveURL(/\/auth\/login\?redirect=(%2F|\/)projects/)
})

test('top menu opens all 5 pages', async ({ page, isMobile }) => {
  await logIn(page)

  const pages = [
    ['Projects', '/projects'],
    ['Team', '/team'],
    ['Reports', '/reports'],
    ['Settings', '/settings'],
    ['Dashboard', '/dashboard']
  ]

  for (const [name, path] of pages) {
    if (isMobile) {
      await page.getByRole('button', { name: 'Menu', exact: true }).click()
    }

    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name }).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  }
})

test('color mode and language survive a reload', async ({ page, isMobile }) => {
  await logIn(page)

  if (isMobile) {
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
  }

  await page.getByRole('link', { name: 'Settings' }).click()
  await page.getByLabel('Theme').first().selectOption('dark')
  await page.getByLabel('Language').first().selectOption('ru')
  await page.reload()

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('heading', { name: 'Настройки', level: 1 })).toBeVisible()
})

test('logout returns to login', async ({ page }) => {
  await logIn(page)
  await page.getByRole('button', { name: 'User menu' }).click()
  await page.getByRole('menuitem', { name: 'Log out' }).click()

  await expect(page).toHaveURL(/\/auth\/login/)
})

// Login, sign up, password recovery and 404 must fit one screen on desktop (phones may scroll)
test.describe('one screen on desktop', () => {
  for (const path of ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password', '/no-such-page']) {
    test(path, async ({ page, isMobile }) => {
      test.skip(isMobile, 'phones may scroll')

      await page.goto(path)
      const { scrollHeight, innerHeight } = await page.evaluate(() => {
        return { scrollHeight: document.documentElement.scrollHeight, innerHeight: window.innerHeight }
      })

      expect(scrollHeight).toBeLessThanOrEqual(innerHeight)
    })
  }
})

test('no horizontal scroll on any layout', async ({ page }) => {
  for (const path of ['/', '/auth/login', '/no-such-page']) {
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

test('works offline after the first visit (service worker)', async ({ page, context }) => {
  await page.goto('/auth/login')
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  // wait until the service worker controls the page and has precached everything
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect.poll(() => { return page.evaluate(() => { return Boolean(navigator.serviceWorker.controller) }) }).toBe(true)

  await context.setOffline(true)
  await page.reload()

  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  await context.setOffline(false)
})

test('serves robots.txt (production build: auth pages are not indexed)', async ({ request }) => {
  const response = await request.get('/robots.txt')

  expect(response.ok()).toBe(true)
  expect(await response.text()).toContain('Disallow: /auth/')
})

test('landing: public page with working section anchors and sign-up link', async ({ page, isMobile }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Everything you need to ship a web app', level: 1 })).toBeVisible()
  await expect(page).toHaveTitle(/Build on a solid foundation/)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /starter/)

  if (!isMobile) {
    // section links are hidden on small screens
    await page.getByRole('navigation', { name: 'Page sections' }).getByRole('link', { name: 'FAQ' }).click()
    await expect(page).toHaveURL(/#faq$/)
    await expect(page.getByRole('heading', { name: 'Questions and answers' })).toBeInViewport()
  }

  await page.getByRole('link', { name: 'Get started free' }).click()
  await expect(page).toHaveURL(/\/auth\/register/)
})

test('landing: a signed-in visitor sees the dashboard link, not sign-up', async ({ page }) => {
  await logIn(page)
  await page.goto('/')

  await expect(page.getByRole('link', { name: 'Open dashboard' }).first()).toBeVisible()
  await expect(page.getByRole('link', { name: 'Get started free' })).toHaveCount(0)
})

test('sitemap.xml lists the landing page and robots.txt points to it', async ({ request, baseURL }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()

  expect(sitemap).toContain(`<loc>${baseURL}/</loc>`)
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${baseURL}/sitemap.xml`)
})
