import { expect, test } from '@playwright/test'
import { button, continueFree, heading, key, skipSurvey } from './site'

const formerRoutes = [
  '/sell',
  '/seller',
  '/marketplace',
  '/offers',
  '/trades?want=item-3',
  '/item/item-1',
  '/messages?seller=maya',
  '/verification',
  '/checkout?item=item-1',
  '/checkout?plan=premium',
  '/admin',
]
const retired =
  /\b(sell|seller|selling|trading|trades?|marketplace|listings?|checkout)\b|add to bag|buy now|make offer/i

test('old marketplace URLs only open the stylist, before and after setup', async ({
  page,
}) => {
  await page.goto('/sell')
  await heading(page, 'Which looks feel like you?')
  await expect(page.locator('body')).not.toContainText(retired)
  await button(page, 'Skip').click()
  await continueFree(page)
  for (const route of formerRoutes) {
    await page.goto(route)
    await heading(page, 'Your outfits')
    await expect(page.locator('body')).not.toContainText(retired)
    await expect(
      page.locator(
        'a[href^="/sell"], a[href^="/trades"], a[href^="/checkout"], input[type="file"]',
      ),
    ).toHaveCount(0)
  }
})

test('old browser activity is left intact and cannot reactivate commerce', async ({
  page,
}) => {
  const legacy = JSON.stringify({
    listings: [{ id: 'private-item', name: 'My private shirt' }],
    membership: 'Seller Pro',
    saved: ['item-2'],
    orders: [{ amount: 99 }],
  })
  await page.goto('/favicon.svg')
  await page.evaluate(
    (value) => localStorage.setItem('form-prototype-v1', value),
    legacy,
  )
  await skipSurvey(page)
  await expect(page.locator('body')).not.toContainText('My private shirt')
  await expect(page.locator('body')).not.toContainText(retired)
  expect(
    await page.evaluate(() => localStorage.getItem('form-prototype-v1')),
  ).toBe(legacy)
})

test('invalid local JSON can be recovered by completing setup', async ({
  page,
}) => {
  await page.goto('/favicon.svg')
  await page.evaluate((key) => localStorage.setItem(key, '{"profile":'), key)
  await skipSurvey(page)
  await page.reload()
  await heading(page, 'Your outfits')
})
