import { expect, type Page } from '@playwright/test'
import type { Profile } from '../src/styling'

export const key = 'form-stylist-v1'

export function button(page: Page, name: string | RegExp) {
  return page.getByRole('button', { name, exact: typeof name === 'string' })
}

export function heading(page: Page, name: string) {
  return expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
}

export function readState(page: Page): Promise<{
  profile: Profile | null
  owned: string[]
  saved: string[]
  plus: boolean
}> {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) || '{}'),
    key,
  )
}

export async function skipSurvey(page: Page) {
  await page.goto('/')
  await button(page, 'Skip').click()
  await continueFree(page)
}

export async function continueFree(page: Page) {
  await expect(button(page, 'Start FORM+ preview')).toBeVisible()
  await button(page, 'Maybe later').click()
  await heading(page, 'Your outfits')
}

export async function openFirstLook(page: Page) {
  const first = page.locator('button.look').first()
  const name = await first.locator('h2').innerText()
  await first.click()
  await heading(page, name)
  return name
}
