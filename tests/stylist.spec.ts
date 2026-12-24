import { expect, test } from '@playwright/test'
import { listings, posts } from '../src/data'
import {
  blankProfile,
  budgets,
  estimate,
  occasions,
  piecesFor,
  recommend,
  styles,
  tipFor,
} from '../src/styling'
import { offersFor } from '../src/prices'

test('each style and occasion yields distinct full outfits with specific advice', () => {
  const looks = recommend(blankProfile, [])
  expect(new Set(looks.map((look) => look.id)).size).toBe(looks.length)
  expect(looks.length).toBeGreaterThanOrEqual(styles.length)
  expect(new Set(looks.map(tipFor)).size).toBe(looks.length)
  for (const { name, look } of styles) {
    expect(looks).toContainEqual(look)
    for (const occasion of occasions) {
      const ranked = recommend(
        { ...blankProfile, styles: [name], occasion },
        [],
      )
      expect(ranked.map((p) => p.id).sort()).toEqual(
        looks.map((p) => p.id).sort(),
      )
    }
  }
  for (const look of looks) {
    const pieces = piecesFor(look)
    expect(pieces.map((item) => item.id)).toEqual(look.items)
    expect(pieces.map((item) => item.category)).toEqual(
      expect.arrayContaining(['Tops', 'Bottoms', 'Footwear']),
    )
  }
})

test('every affordable outfit ranks above over-budget options', () => {
  for (const budget of budgets.filter((value) => value > 0)) {
    for (const owned of [[], ['item-5', 'item-13', 'item-48']]) {
      const ranked = recommend(
        { styles: ['Streetwear', 'Vintage'], occasion: 'Going out', budget },
        owned,
      )
      const overBudget = ranked.map((look) => estimate(look, owned) > budget)
      expect(overBudget).toEqual([...overBudget].sort())
    }
  }
})

test('owned and substituted pieces change the budget, never going below zero', () => {
  const look = posts[0]
  const pieces = piecesFor(look)
  const item = pieces[0]
  const total = pieces.reduce((sum, piece) => sum + piece.price, 0)
  expect(estimate(look, [])).toBe(total)
  expect(estimate(look, [item.id])).toBe(total - item.price)
  expect(
    estimate(
      look,
      pieces.map((piece) => piece.id),
    ),
  ).toBe(0)
  const alternative = listings.find(
    (piece) => piece.id !== item.id && piece.category === item.category,
  )!
  const swap = { [item.id]: alternative.id }
  expect(piecesFor(look, swap)[0]).toEqual(alternative)
  expect(estimate(look, [], swap)).toBe(total - item.price + alternative.price)
  expect(estimate(look, [alternative.id], swap)).toBe(total - item.price)
  expect(piecesFor(look)).toEqual(pieces)
})

test('each demo piece has distinct external comparisons priced from its estimate', () => {
  for (const item of listings) {
    const offers = offersFor(item)
    expect(offers.length).toBeGreaterThan(1)
    expect(offers[0].price).toBe(item.price)
    expect(new Set(offers.map((offer) => offer.store)).size).toBe(offers.length)
    for (const [i, offer] of offers.entries()) {
      if (i > 0) expect(offer.price).toBeGreaterThanOrEqual(offers[i - 1].price)
      const url = new URL(offer.url)
      expect(url.protocol).toBe('https:')
      expect(['www.ebay.com', 'www.depop.com', 'www.google.com']).toContain(
        url.hostname,
      )
      expect(
        url.searchParams.get('q') || url.searchParams.get('_nkw'),
      ).toContain(item.name)
    }
  }
})
