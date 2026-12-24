import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { baseURL, visitScreens } from './preview-routes.mjs'

await mkdir('screenshots', { recursive: true })
const browser = await chromium.launch()
const errors = []
try {
  for (const isMobile of [false, true]) {
    const device = isMobile ? 'mobile' : 'desktop'
    const page = await browser.newPage({
      baseURL,
      isMobile,
      hasTouch: isMobile,
      viewport: isMobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 1100 },
    })
    let current = 'load'
    let count = 0
    const issue = (message) =>
      errors.push(device + ' ' + current + ' ' + message)
    page.on('pageerror', (e) => issue(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') issue(m.text())
    })
    await visitScreens(page, async (label) => {
      current = label
      const missing = await page.locator('img').evaluateAll(async (images) => {
        for (const img of images) img.loading = 'eager'
        const loaded = await Promise.allSettled(
          images.map((img) => img.decode()),
        )
        return images
          .filter(
            (img, i) => !img.naturalWidth || loaded[i].status === 'rejected',
          )
          .map((img) => img.src)
      })
      if (missing.length) issue('Missing images ' + missing.join(', '))
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        issue('Horizontal overflow')
      await page.screenshot({
        path: 'screenshots/stylist-' + label + '-' + device + '.png',
        fullPage: true,
        animations: 'disabled',
      })
      count++
    })
    console.log(device, count, 'stylist screens checked')
    await page.close()
  }
} finally {
  await browser.close()
}
if (errors.length) {
  console.error(errors)
  process.exitCode = 1
} else console.log('No browser errors, broken images or horizontal overflow.')
