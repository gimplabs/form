import { brands, sellers, type Post, type Listing } from './data'
import type { State } from './store'
import { tradeEligible, normalName } from './logic'

export type Entry = Post | Listing
export const isPost = (entry: Entry): entry is Post => 'user' in entry
export const creator = (entry: Entry) =>
  isPost(entry) ? entry.user : entry.seller
export const labels = (entry: Entry) =>
  isPost(entry) ? entry.brands || [] : [entry.brand]
export const title = (entry: Entry) =>
  isPost(entry) ? entry.title : entry.name
export const href = (entry: Entry) =>
  (isPost(entry) ? '/post/' : '/item/') + entry.id
export const feedTabs = [
  'For you',
  'Following',
  'Trending',
  'Under $50',
  'Under $100',
  'Thrift finds',
  'Available to trade',
  'New brands',
]
export const allFilters = {
  content: 'All',
  style: 'All',
  category: 'All',
  color: 'All',
  budget: 0,
  exploration: false,
  query: '',
}
export type Filters = typeof allFilters
const freshLabels = [
  'Brain Dead',
  'Our Legacy',
  'Baggu',
  'Camper',
  'COS',
  'Nike ACG',
]
export function matches(entry: Entry, query: string, pieces: Listing[] = []) {
  const seller = sellers.find((s) => s.id === creator(entry))
  const attributes = (isPost(entry) ? pieces : [entry])
    .map((x) =>
      [x.name, x.brand, x.category, x.color, x.size, x.condition].join(' '),
    )
    .join(' ')
  const text = normalName(
    [
      title(entry),
      entry.aesthetic,
      labels(entry).join(' '),
      isPost(entry) ? entry.type : '',
      attributes,
      seller?.name,
      seller?.handle,
    ].join(' '),
  )
  const terms = query.trim().split(/\s+/).map(normalName).filter(Boolean)
  return terms.length > 0 && terms.every((term) => text.includes(term))
}

export function makeRecommender(state: State) {
  const all = [...state.posts, ...state.listings]
  const weight = new Map<string, number>()
  const track = (id: string, points: number) => {
    const x = all.find((e) => e.id === id)
    if (x) weight.set(x.aesthetic, (weight.get(x.aesthetic) || 0) + points)
  }
  for (const id of state.likes) track(id, 3)
  for (const id of state.saved) track(id, 5)
  for (const id of state.viewed.slice(-8)) track(id, 1)
  const selected = new Set([...state.style.brands, ...state.followedBrands])
  const active =
    state.style.complete ||
    weight.size > 0 ||
    selected.size > 0 ||
    state.following.join(',') !== 'noah,maya' ||
    state.wardrobe.length !== 3
  return (entry: Entry) => {
    const reasons: string[] = []
    let score = 0
    const add = (points: number, reason: string) => {
      score += points
      reasons.push(reason)
    }
    if (active && state.personalization) {
      const brand = labels(entry).find((b) => selected.has(b))
      if (brand) add(11, 'You follow or selected ' + brand + '.')
      if (state.style.aesthetics.includes(entry.aesthetic))
        add(8, 'You chose ' + entry.aesthetic + ' for your Style DNA.')
      if (state.style.dislikes?.includes(entry.aesthetic)) score -= 10
      if (weight.has(entry.aesthetic))
        add(
          Math.min(12, weight.get(entry.aesthetic)!),
          entry.aesthetic + ' appears in your recent views, likes or saves.',
        )
      if (state.following.includes(creator(entry)))
        add(3, 'You follow this creator.')
      if (
        state.style.complete &&
        entry.price > 0 &&
        entry.price <= state.style.budget
      )
        add(2, 'Within your preferred budget.')
      if (!isPost(entry)) {
        if (entry.size === state.style.size)
          add(1, 'Matches the size on your profile.')
        if (
          state.wardrobe.some(
            (w) => w.color === entry.color && w.category !== entry.category,
          )
        )
          add(2, 'Pairs with a color already in your wardrobe.')
        if (state.style.categories?.includes(entry.category))
          add(2, 'One of your preferred categories.')
      }
    }
    return {
      score,
      reasons: reasons.length
        ? reasons
        : ['An editor’s pick from our ' + entry.aesthetic + ' collection.'],
    }
  }
}

const spotlight = [
  'post-1',
  'item-1',
  'post-5',
  'post-7',
  'post-6',
  'post-3',
  'item-3',
  'post-2',
  'post-4',
  'item-22',
  'post-8',
  'post-12',
  'post-10',
  'item-18',
  'post-9',
  'item-34',
  'post-11',
  'post-13',
  'item-32',
  'post-14',
  'item-8',
  'post-16',
  'post-20',
  'item-12',
  'post-15',
  'post-17',
  'item-14',
  'post-19',
  'post-18',
  'item-35',
]
export function getFeed(
  state: State,
  tab: string,
  f: Filters,
  suggest = makeRecommender(state),
) {
  const items = new Map(state.listings.map((x) => [x.id, x]))
  const entries: Entry[] = [
    ...state.posts,
    ...state.listings.filter((l) => !l.sold),
  ]
  const order = new Map(spotlight.map((id, i) => [id, i]))
  const view = entries.filter((x) => {
    const post = isPost(x)
    if (state.hidden.includes(x.id)) return false
    if (
      (f.content === 'Outfits' && (!post || x.type !== 'outfit')) ||
      (f.content === 'Listings' && post)
    )
      return false
    if (f.style !== 'All' && x.aesthetic !== f.style) return false
    if (f.budget > 0 && (x.price > f.budget || !x.price)) return false
    if (f.category !== 'All' || f.color !== 'All' || f.query) {
      const parts = post
        ? (x.items || [])
            .map((id) => items.get(id))
            .filter((p): p is Listing => !!p)
        : [x]
      if (f.query && !matches(x, f.query, parts)) return false
      if (
        (f.category !== 'All' || f.color !== 'All') &&
        !parts.some(
          (p) =>
            (f.category === 'All' || p.category === f.category) &&
            (f.color === 'All' || p.color === f.color),
        )
      )
        return false
    }
    switch (tab) {
      case 'Following':
        return (
          state.following.includes(creator(x)) ||
          labels(x).some((l) => state.followedBrands.includes(l))
        )
      case 'Under $50':
        return x.price > 0 && x.price < 50
      case 'Under $100':
        return x.price > 0 && x.price < 100
      case 'Thrift finds':
        return post ? x.type === 'find' : x.brand === 'Vintage' || x.price < 30
      case 'Available to trade':
        return !post && tradeEligible(x)
      case 'New brands':
        return labels(x).some(
          (b) =>
            freshLabels.includes(b) ||
            (!brands.some((v) => v.name === b) && b !== 'Vintage'),
        )
      default:
        return true
    }
  })
  const variety = new Map<string, number>()
  return view
    .map((x, i) => {
      const rank =
        order.get(x.id) ?? (creator(x) === 'me' ? -1 : spotlight.length + i)
      const { score, reasons } = suggest(x)
      let interest = tab === 'For you' ? score : 0
      if (tab === 'For you' && f.exploration) {
        // Mix different aesthetics even when there is no personalization history.
        const seen = variety.get(x.aesthetic) ?? 0
        variety.set(x.aesthetic, seen + 1)
        interest = -Math.max(0, score) - seen * 6
        reasons.splice(
          0,
          reasons.length,
          'You asked to explore outside your usual style. This pick brings ' +
            x.aesthetic +
            ' into the mix.',
        )
      }
      const priority =
        tab === 'Trending'
          ? isPost(x)
            ? x.likes
            : x.views / 1.7
          : interest - rank / 14
      return { entry: x, priority, reasons }
    })
    .sort((a, b) => b.priority - a.priority)
}
