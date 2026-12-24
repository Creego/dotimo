import AxeBuilder from '@axe-core/playwright'

import { expect, test } from './fixtures'

const GUEST_PAGES = ['/', '/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password', '/no-such-page']
const PRIVATE_PAGES = ['/dashboard', '/projects', '/team', '/reports', '/settings']

for (const theme of ['light', 'dark']) {
  test.describe(`accessibility (${theme})`, () => {
    for (const path of [...GUEST_PAGES, ...PRIVATE_PAGES]) {
      test(path, async ({ page }) => {
        await page.addInitScript(
          ({ theme, isPrivate }) => {
            localStorage.setItem('color-mode', theme)

            if (isPrivate) {
              localStorage.setItem('session', JSON.stringify({ name: 'anna', email: 'anna@example.com' }))
            }
          },
          { theme, isPrivate: PRIVATE_PAGES.includes(path) }
        )
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze()

        expect(violations.map((v) => { return `${v.id}: ${v.nodes.map((n) => { return n.target.join(' ') }).join(', ')}` })).toEqual([])
      })
    }
  })
}
