import { chromium } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { baseURL, visitScreens } from './preview-routes.mjs'

const browser = await chromium.launch()
let checks = 0
try {
  for (const viewport of [
    { width: 1440, height: 1000 },
    { width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ baseURL, viewport })
    const page = await context.newPage()
    await visitScreens(page, async (label) => {
      // Measure the interface once text transitions reach their final opacity.
      await page.evaluate(() =>
        Promise.allSettled(
          document
            .getAnimations()
            .filter((a) =>
              Number.isFinite(a.effect?.getComputedTiming().endTime),
            )
            .map((a) => a.finished),
        ),
      )
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      checks++
      for (const { id, impact, nodes } of violations) {
        console.error(
          viewport.width,
          label,
          id,
          impact,
          nodes.slice(0, 8).map((n) => [n.target, n.failureSummary]),
        )
        process.exitCode = 1
      }
    })
    await context.close()
  }
} finally {
  await browser.close()
}
console.log('Automated accessibility checks completed', checks)
