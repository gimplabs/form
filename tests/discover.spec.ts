import { expect, test } from '@playwright/test'
import { styles } from '../src/styling'
import { button, continueFree, heading, readState, skipSurvey } from './site'

test('a visitor can choose multiple styles, go back and persist the finished profile', async ({
  page,
}) => {
  await page.goto('/')
  await heading(page, 'Which looks feel like you?')
  await expect(button(page, 'Continue')).toBeDisabled()
  for (const { name } of styles) {
    await expect(button(page, name)).toHaveAttribute('aria-pressed', 'false')
  }
  await button(page, 'Vintage').click()
  await button(page, 'Tailored').click()
  await button(page, 'Continue').click()
  await heading(page, 'What are you dressing for?')
  await page.getByRole('radio', { name: 'Work' }).check()
  await button(page, 'Continue').click()
  await heading(page, 'What’s your outfit budget?')
  await page.getByRole('radio', { name: 'Up to $150' }).check()
  await button(page, 'Back').click()
  await expect(page.getByRole('radio', { name: 'Work' })).toBeChecked()
  await button(page, 'Back').click()
  await expect(button(page, 'Vintage')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Tailored')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Vintage').click()
  await button(page, 'Continue').click()
  await button(page, 'Continue').click()
  await expect(page.getByRole('radio', { name: 'Up to $150' })).toBeChecked()
  await button(page, 'See my outfits').click()
  await continueFree(page)
  expect((await readState(page)).plus).toBe(false)
  const profile = { styles: ['Tailored'], occasion: 'Work', budget: 150 }
  await expect
    .poll(async () => (await readState(page)).profile)
    .toEqual(profile)
  await page.reload()
  await heading(page, 'Your outfits')
  expect((await readState(page)).profile).toEqual(profile)
})

test('skip opens inspiration and retaking the survey reorders the looks', async ({
  page,
}) => {
  await skipSurvey(page)
  const titles = page.locator('.look-card h2')
  const before = await titles.allInnerTexts()
  expect(new Set(before).size).toBe(before.length)
  expect(before.length).toBeGreaterThan(1)
  await button(page, 'Retake survey').click()
  await heading(page, 'Which looks feel like you?')
  await button(page, 'Romantic').click()
  await button(page, 'Continue').click()
  await page.getByRole('radio', { name: 'Date night' }).check()
  await button(page, 'Continue').click()
  await page.getByRole('radio', { name: 'No limit' }).check()
  await button(page, 'See my outfits').click()
  await heading(page, 'Your outfits')
  const after = await titles.allInnerTexts()
  expect(after).not.toEqual(before)
  expect(after[0]).toBe('Sunday in Paris')
})

test('small-screen survey and recommendations work by touch', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({
    baseURL,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 375, height: 812 },
  })
  await page.goto('/')
  const fits = async () =>
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(375)
  await heading(page, 'Which looks feel like you?')
  await fits()
  await button(page, 'Streetwear').tap()
  await button(page, 'Continue').tap()
  await heading(page, 'What are you dressing for?')
  await fits()
  await page.getByText('Weekend', { exact: true }).tap()
  await button(page, 'Continue').tap()
  await heading(page, 'What’s your outfit budget?')
  await fits()
  await page.getByText('No limit', { exact: true }).tap()
  await button(page, 'See my outfits').tap()
  await expect(button(page, 'Start FORM+ preview')).toBeVisible()
  await fits()
  await button(page, 'Maybe later').tap()
  await heading(page, 'Your outfits')
  await fits()
  await page.locator('button.look').first().tap()
  await expect(button(page, 'Save look')).toBeVisible()
  await fits()
  await page.close()
})
