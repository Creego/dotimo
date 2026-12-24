import { test as base, expect } from '@playwright/test'

// Every e2e test fails on console errors and page exceptions. That also catches CSP violations
// ("Refused to execute/load …"), because the preview server sends the production security headers.
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems: string[] = []

    // the specs use English labels; the app starts in Russian
    await page.addInitScript(() => {
      localStorage.setItem('locale', 'en')
    })

    page.on('console', (message) => {
      if (message.type() === 'error') {
        problems.push(message.text())
      }
    })
    page.on('pageerror', (error) => {
      problems.push(error.message)
    })

    await use(page)
    // Violations can be reported a frame after load
    await page.evaluate(() => {
      return new Promise((resolve) => {
        requestAnimationFrame(() => {
          setTimeout(resolve, 100)
        })
      })
    })

    expect(problems, 'console errors or CSP violations').toEqual([])
  }
})

export { expect }
