import { expect, test } from '@playwright/test'
import { posts } from '../src/data'
import { estimate, piecesFor, tipFor } from '../src/styling'
import { offersFor } from '../src/prices'
import { button, heading, openFirstLook, readState, skipSurvey } from './site'

function lookByName(name: string) {
  const look = posts.find((post) => post.title === name)
  if (!look) throw Error('Unknown look ' + name)
  return look
}

test('save from the feed, open from Saved, and remove from details after a refresh', async ({
  page,
}) => {
  await skipSurvey(page)
  const card = page.locator('.look-card').first()
  const save = card.getByRole('button', { name: /^Save / })
  const name = (await save.getAttribute('aria-label'))!.replace(/^Save /, '')
  const look = lookByName(name)
  await save.click()
  await expect
    .poll(async () => (await readState(page)).saved)
    .toEqual([look.id])
  await page.reload()
  await button(page, 'Saved').click()
  await heading(page, 'Saved looks')
  await expect(page.locator('.look-card')).toHaveCount(1)
  await page.locator('button.look').filter({ hasText: name }).click()
  await heading(page, name)
  await button(page, 'Unsave look').click()
  await button(page, 'Back').click()
  await heading(page, 'Saved looks')
  await expect(page.locator('.look-card')).toHaveCount(0)
  expect((await readState(page)).saved).toEqual([])
})

test('styling advice and cost respond to clothing already in the wardrobe', async ({
  page,
}) => {
  await skipSurvey(page)
  const look = lookByName(await openFirstLook(page))
  await expect(page.getByText(tipFor(look), { exact: true })).toBeVisible()
  const first = piecesFor(look)[0]
  const own = page
    .locator('.piece')
    .filter({ hasText: first.name })
    .locator('button.own')
  await expect(own).toHaveAttribute('aria-pressed', 'false')
  await expect(page.locator('.total strong')).toHaveText(
    '$' + estimate(look, []),
  )
  await own.click()
  await expect(own).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.total strong')).toHaveText(
    '$' + estimate(look, [first.id]),
  )
  await page.reload()
  await button(page, 'Wardrobe').click()
  await heading(page, 'My wardrobe')
  await button(page, 'Owned').click()
  const catalog = page.locator('button.closet-item')
  const piece = catalog.filter({ hasText: first.name })
  await expect(piece).toHaveAttribute('aria-pressed', 'true')
  await expect(catalog).toHaveCount(1)
  await piece.click()
  await expect(catalog).toHaveCount(0)
  await button(page, 'All pieces').click()
  await expect(piece).toHaveAttribute('aria-pressed', 'false')
})

test('price comparisons lead to store searches with the cheapest example first', async ({
  page,
}) => {
  await skipSurvey(page)
  const look = lookByName(await openFirstLook(page))
  const item = piecesFor(look)[0]
  const toggle = button(page, 'Compare prices for ' + item.name)
  await toggle.click()
  const links = page.locator('a[href^="https://"]')
  const offers = offersFor(item)
  await expect(links).toHaveCount(offers.length)
  await expect(page.locator('body')).toContainText(/sample prices/i)
  for (const [i, offer] of offers.entries()) {
    const link = links.nth(i)
    await expect(link).toHaveAttribute('href', offer.url)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
    await expect(link).toContainText(offer.store)
    await expect(link).toContainText('$' + offer.price)
  }
  await expect(
    page.getByRole('button', { name: /checkout|buy now|add to bag/i }),
  ).toHaveCount(0)
  await toggle.click()
  await expect(links).toHaveCount(0)
})

test('first run offers the $5 monthly stylist preview even if setup is skipped', async ({
  page,
}) => {
  const submitted: string[] = []
  page.on('request', (request) => {
    if (request.method() === 'POST') submitted.push(request.url())
  })
  await page.goto('/')
  await button(page, 'Skip').click()
  await heading(page, 'FORM+')
  await expect(page.locator('body')).toContainText(
    /\$5(?:\.00)?\s*(?:\/|per|a)\s*month/i,
  )
  await expect(button(page, 'Maybe later')).toBeVisible()
  await expect(page.locator('input, iframe, form[action]')).toHaveCount(0)
  await button(page, 'Start FORM+ preview').click()
  await heading(page, 'Your outfits')
  const priority = page.getByRole('checkbox', {
    name: 'Prioritize my wardrobe',
  })
  await expect(priority).toBeChecked()
  await expect.poll(async () => (await readState(page)).plus).toBe(true)
  await page.reload()
  await heading(page, 'Your outfits')
  await expect(priority).toBeChecked()
  expect(submitted).toEqual([])
})

test('FORM+ is a reversible local subscription preview, with no payment form', async ({
  page,
}) => {
  await skipSurvey(page)
  await button(page, 'Wardrobe').click()
  await page
    .locator('button.closet-item')
    .filter({ hasText: 'Relaxed black blazer' })
    .click()
  await button(page, 'For you').click()
  await heading(page, 'Your outfits')
  const topLook = page.locator('.look-card h2').first()
  const before = await topLook.innerText()
  expect(before).not.toBe('Archive tailoring')
  const open = button(page, 'FORM+')
  const dialog = page.getByRole('dialog')
  await open.click()
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('input,form[action],iframe')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await open.click()
  await button(page, 'Try FORM+').click()
  const priority = page.getByRole('checkbox', {
    name: 'Prioritize my wardrobe',
  })
  await expect(priority).toBeChecked()
  await expect(topLook).toHaveText('Archive tailoring')
  await expect.poll(async () => (await readState(page)).plus).toBe(true)
  await page.reload()
  await expect(priority).toBeChecked()
  await expect(topLook).toHaveText('Archive tailoring')
  await priority.uncheck()
  await expect(priority).not.toBeChecked()
  await expect(topLook).toHaveText(before)
  await open.click()
  await button(page, 'End preview').click()
  await expect(priority).toHaveCount(0)
  await expect.poll(async () => (await readState(page)).plus).toBe(false)
})

test('retaking the survey preserves favorites and wardrobe choices', async ({
  page,
}) => {
  await skipSurvey(page)
  const look = lookByName(await openFirstLook(page))
  const item = piecesFor(look)[0]
  await button(page, 'Save look').click()
  await button(page, 'I own this, ' + item.name).click()
  await button(page, 'Back').click()
  await button(page, 'Retake survey').click()
  await button(page, 'Minimal').click()
  await button(page, 'Continue').click()
  await page.getByRole('radio', { name: 'Travel' }).check()
  await button(page, 'Continue').click()
  await page.getByRole('radio', { name: 'Up to $250' }).check()
  await button(page, 'See my outfits').click()
  await heading(page, 'Your outfits')
  await expect
    .poll(() => readState(page))
    .toMatchObject({
      profile: { styles: ['Minimal'], occasion: 'Travel', budget: 250 },
      saved: [look.id],
      owned: [item.id],
    })
})
