import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    viewport: { width: 393, height: 852 },
    hasTouch: true,
    offline: true,
  })
  page.setDefaultTimeout(6000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  // Capture Linking.openURL destinations without opening a window or making a request.
  await page.addInitScript(() => {
    window.previewLinks = []
    window.open = (url) => {
      window.previewLinks.push(String(url))
      return null
    }
  })
  const role = (name, kind = 'button') =>
    page.getByRole(kind, { name, exact: typeof name === 'string' }).first()
  const press = (name, kind) => role(name, kind).tap()
  const wait = (name, kind) => role(name, kind).waitFor()
  const text = (value) =>
    page.getByText(value, { exact: true }).last().waitFor()
  const tab = (name) => press(name, 'tab')
  async function stylingOnly() {
    const visible = await page.locator('body').innerText()
    assert.doesNotMatch(
      visible,
      /\b(sell|seller|listing|listings|trade|trading|shopping bag|add to bag|checkout|review order|inbox)\b/i,
    )
  }
  async function checkPhotos(minimum) {
    await page.waitForFunction(
      (n) =>
        [...document.images].filter(
          (image) => image.getBoundingClientRect().width,
        ).length >= n,
      minimum,
    )
    const count = await page.evaluate(async () => {
      const images = [...document.images].filter(
        (image) => image.getBoundingClientRect().width,
      )
      await Promise.all(
        images.map((image) => {
          image.loading = 'eager'
          return image.decode()
        }),
      )
      return images.length
    })
    assert.ok(
      count >= minimum,
      'Expected at least ' + minimum + ' visible photos, got ' + count,
    )
  }
  async function checkSizes(control, kind = 'button') {
    for (const [width, height] of [
      [320, 568],
      [375, 667],
      [430, 932],
      [1366, 768],
      [393, 852],
    ]) {
      await page.setViewportSize({ width, height })
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      const box = await role(control, kind).boundingBox()
      assert.ok(
        box && box.y >= 0 && box.y + box.height <= height + 1,
        control + ' is outside the viewport at width ' + width,
      )
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      )
    }
  }

  await page.goto(new URL('./dist/FORM iOS Preview.html', import.meta.url).href)
  await text('What’s your style?')
  for (const style of [
    'Streetwear',
    'Romantic',
    'Tailored',
    'Vintage',
    'Sporty',
    'Minimal',
  ]) {
    await wait(style, 'checkbox')
  }
  await checkPhotos(6)
  await checkSizes('Continue')
  await press('Streetwear', 'checkbox')
  await press('Continue')
  await press('Going out', 'radio')
  await press('Continue')
  await press('Up to $250', 'radio')
  await press('Show my outfits')
  await wait('Start FORM+ preview')
  assert.match(await page.locator('body').innerText(), /\$5(?!\d)/)
  await press('Maybe later')
  await wait('See outfit')
  await checkSizes('Today', 'tab')
  await stylingOnly()
  await press('See outfit')
  await press('Save Pit stop in SoHo')
  await wait('Unsave Pit stop in SoHo')
  await checkPhotos(6)
  await stylingOnly()

  // The five original pieces total $170. A closet item costs nothing to reuse.
  await text('$170')
  await press('I own Striped racing jacket')
  await text('$98')
  await press('Swap Striped racing jacket')
  await press('Use Detroit canvas jacket')
  await text('$183')
  await press('Swap Detroit canvas jacket')
  await press('Restore original')
  await text('$98')
  await press('Compare prices for Striped racing jacket')
  await text('Sample prices in USD')
  await stylingOnly()
  await press('Save Striped racing jacket')
  await wait('Remove from closet')
  for (const store of ['eBay', 'Depop', 'Google Shopping']) {
    await press('Search ' + store + ' for Striped racing jacket', 'link')
  }
  const links = await page.evaluate(() => window.previewLinks)
  assert.deepEqual(
    links.map((url) => new URL(url).hostname),
    ['www.ebay.com', 'www.depop.com', 'www.google.com'],
  )
  for (const href of links) {
    const url = new URL(href)
    assert.equal(url.protocol, 'https:')
    assert.match(
      url.searchParams.get('_nkw') ?? url.searchParams.get('q'),
      /Striped racing jacket/i,
    )
  }
  await press('Back')
  await press('Back')

  // A reload in this same file context should retain the profile, saves and closet.
  await page.reload()
  await wait('See outfit')
  await press('See outfit')
  await wait('Unsave Pit stop in SoHo')
  await wait('Remove Striped racing jacket from closet')
  await text('$98')
  await press('Back')
  await tab('Explore')
  await page.getByLabel('Search outfits', { exact: true }).waitFor()
  await stylingOnly()
  await tab('Closet')
  await text('My closet')
  await wait('Add pieces')
  await stylingOnly()
  await tab('Saved')
  await wait('Unsave Pit stop in SoHo')
  await tab('Pieces')
  await wait('Unsave Striped racing jacket')
  await stylingOnly()
  await tab('Profile')
  await stylingOnly()
  await press('Retake style survey')
  await text('What’s your style?')
  await press('Cancel')
  await tab('Today')
  await press('Next look')
  await role('Unsave Pit stop in SoHo').waitFor({ state: 'hidden' })
  await press('FORM+')
  await press('Start FORM+ preview')
  await wait('See outfit')

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await press('Skip')
  await wait('Start FORM+ preview')
  await press('Maybe later')
  await wait('See outfit')
  assert.deepEqual(errors, [])
  console.log(
    'Offline preview passed. Survey, outfit guidance, closet, swaps, sample price links, saved items, FORM+, persistence and five viewports checked.',
  )
} finally {
  await browser.close()
}
