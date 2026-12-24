import AxeBuilder from '@axe-core/playwright'

import { expect, test } from './fixtures'

for (const theme of ['light', 'dark']) {
  test.describe(`accessibility (${theme})`, () => {
    for (const path of ['/', '/no-such-page']) {
      test(path, async ({ page }) => {
        await page.addInitScript((theme) => {
          localStorage.setItem('color-mode', theme)
        }, theme)
        await page.goto(path)
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

        // a selected item shows all the controls
        if (path === '/') {
          await page.getByRole('button', { name: 'Door' }).click()
          await page.getByRole('button', { name: 'Wall lamp' }).click()
        }

        // a button that has just lost the selection is still fading: measure colors after that
        await page.evaluate(async () => {
          await Promise.all(document.getAnimations().map((animation) => { return animation.finished }))
        })

        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()

        expect(violations.map((v) => { return `${v.id}: ${v.nodes.map((n) => { return n.target.join(' ') }).join(', ')}` })).toEqual([])
      })
    }
  })
}
