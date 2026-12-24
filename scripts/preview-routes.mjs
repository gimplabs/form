export const baseURL = process.env.FORM_PREVIEW_URL || 'http://127.0.0.1:5173'

// The survey and stylist use local UI state, so check them via real user actions.
export async function visitScreens(page, inspect) {
  const button = (name) =>
    page.getByRole('button', { name, exact: typeof name === 'string' })
  const heading = (name) =>
    page.getByRole('heading', { level: 1, name, exact: true })
  async function check(label, marker) {
    await marker.waitFor({ state: 'visible' })
    await page.evaluate(() => document.fonts.ready)
    await inspect(label)
  }
  await page.goto('/')
  await check('style-survey', heading('Which looks feel like you?'))
  await button('Streetwear').click()
  await button('Vintage').click()
  await check('selected-styles', button('Continue'))
  await button('Continue').click()
  await check('occasion', heading('What are you dressing for?'))
  await page.getByText('Weekend', { exact: true }).click()
  await button('Continue').click()
  await check('outfit-budget', heading('What’s your outfit budget?'))
  await page.getByText('Up to $150', { exact: true }).click()
  await button('See my outfits').click()
  await check('startup-subscription', button('Start FORM+ preview'))
  await button('Maybe later').click()
  await check('outfit-ideas', heading('Your outfits'))
  await page.locator('button.look').first().click()
  await check('outfit-detail', button('Save look'))
  await button('Save look').click()
  await button(/^Compare prices for /)
    .first()
    .click()
  await check('price-comparison', page.locator('a[href^="https://"]').first())
  await button(/^Compare prices for /)
    .first()
    .click()
  await page.locator('button.own').first().click()
  await check('outfit-with-owned-piece', button('Unsave look'))
  await button('Back').click()
  await button('Saved').click()
  await check('saved-looks', heading('Saved looks'))
  await button('Wardrobe').click()
  await check('wardrobe', heading('My wardrobe'))
  await button('Owned').click()
  await check('wardrobe-owned', page.locator('button.closet-item').first())
  await button('For you').click()
  await button('FORM+').click()
  await check('stylist-subscription', page.getByRole('dialog'))
  await button('Try FORM+').click()
  await check(
    'closet-priority',
    page.getByRole('checkbox', { name: 'Prioritize my wardrobe' }),
  )
}
