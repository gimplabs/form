import { outfits } from '../data'
import type { Listing, Post } from '../data'
import type { State } from '../store'
import { tradeEligible } from '../logic'

export const paletteSamples: Record<string, string[]> = {
  'Earth tones': ['#343b2f', '#77634d', '#a88b67', '#d5c9ae', '#f4f0df'],
  Monochrome: ['#222322', '#535452', '#90918d', '#d0d0c8', '#f8f7f4'],
  'Bright accents': ['#182d47', '#245e98', '#ce382f', '#e3b83c', '#fffaee'],
  'Anything goes': ['#402828', '#5b6c4e', '#9786a9', '#c75f4d', '#eadfba'],
}

const paletteMatches: Record<string, RegExp> = {
  'Earth tones':
    /olive|brown|tan|cream|khaki|beige|sand|rust|green|camel|stone/i,
  Monochrome: /black|white|gr[ae]y|charcoal|silver|cream|ivory/i,
  'Bright accents':
    /red|pink|purple|orange|yellow|cobalt|blue|lime|teal|green/i,
}

export const occasionMatches: Record<string, RegExp> = {
  'A night out': /leather|boot|black|gothic|archive|draped|avant-garde/i,
  'Creative work': /knit|shirt|workwear|coat|canvas|straight|tote/i,
  'Warm weather': /cotton|short sleeve|tee|cap|tote|low|sneaker|linen/i,
  'A special occasion':
    /oxford|shirt|leather|derby|coat|minimalism|knit|loafer/i,
  Everyday: /tee|sneaker|relaxed|cotton|denim|jeans|canvas/i,
}
const families = [
  ['Vintage Americana', 'Workwear', 'Skater', 'Grunge'],
  ['Archive', 'Avant-garde', 'Minimalism', 'Gothic'],
  ['Gorpcore', 'Techwear', 'Japanese streetwear'],
  ['Japanese streetwear', 'Underground', 'Skater', 'Y2K'],
  ['Gothic', 'Punk', 'Grunge', 'Underground'],
]
export type Piece = Pick<
  Listing,
  | 'id'
  | 'name'
  | 'brand'
  | 'category'
  | 'price'
  | 'image'
  | 'color'
  | 'size'
  | 'aesthetic'
> & {
  source: 'Your wardrobe' | 'Secondhand' | 'New'
  trade: boolean
}
export type Preferences = {
  budget: number
  palette: string
  occasion: string
  aesthetic: string
  influences: string
  useWardrobe: boolean
  tradesOnly: boolean
  brandsOnly: boolean
  source: string
  exact: boolean
}
export type SavedLook = State['savedOutfits'][number] & {
  inspiration?: string
  anchorId?: string
  boardId?: string
  preferences?: Preferences
}
export type Recommendation = {
  pieces: Piece[]
  minimum: number
  issue?: string
}
export const categories = [
  'Tops',
  'Bottoms',
  'Footwear',
  'Outerwear',
  'Accessories',
]
export const required = categories.slice(0, 3)
export const totalOf = (pieces: Piece[]) =>
  Math.round(pieces.reduce((n, x) => n + x.price, 0) * 100) / 100

export function allPieces(state: State): Piece[] {
  const owned = state.wardrobe.map((w) => ({
    ...w,
    price: 0,
    source: 'Your wardrobe' as const,
    trade: false,
    aesthetic:
      state.listings.find((l) => l.id === w.id.replace(/^wardrobe-/, ''))
        ?.aesthetic || '',
  }))
  return [
    ...owned,
    ...state.listings
      .filter(
        (x) =>
          !x.sold &&
          !x.owned &&
          (x.purchasesEnabled !== false || tradeEligible(x)),
      )
      .map((x): Piece => ({
        ...x,
        source: /^new\b/i.test(x.condition) ? 'New' : 'Secondhand',
        trade: tradeEligible(x),
      })),
  ]
}

export function photoItems(post?: Post) {
  if (!post) return []
  return post.items?.length
    ? post.items
    : outfits.find((o) => o.postId === post.id)?.items || []
}

export function availablePieces(
  state: State,
  pieces: Piece[],
  prefs: Preferences,
) {
  return pieces.filter((piece) => {
    if (piece.source === 'Your wardrobe') return prefs.useWardrobe
    if (prefs.tradesOnly && !piece.trade) return false
    if (prefs.brandsOnly && !state.style.brands.includes(piece.brand))
      return false
    if (prefs.source === 'New only' && piece.source !== 'New') return false
    if (prefs.source === 'Secondhand only' && piece.source !== 'Secondhand')
      return false
    return true
  })
}

// These are transparent, local ranking signals. The reference supplies its tagged
// pieces and aesthetic, never a fabricated identification of the photo.
function scorePiece(
  state: State,
  piece: Piece,
  prefs: Preferences,
  references: Piece[],
  previous: Piece[],
) {
  const tags = [piece.name, piece.aesthetic, piece.brand, piece.color].join(' ')
  const tokens = tags.toLowerCase().split(/[\s-]+/)
  const influences = prefs.influences
    .toLowerCase()
    .split(/[\s,.-]+/)
    .filter((t) => t.length > 2)
  const similar = references.filter((r) => r.category === piece.category)
  const family = families.some(
    (group) =>
      group.includes(prefs.aesthetic) && group.includes(piece.aesthetic),
  )
  let score = 0
  if (piece.source === 'Your wardrobe')
    score += required.includes(piece.category) ? 46 : 12
  if (
    state.style.dislikes?.includes(piece.aesthetic) &&
    prefs.aesthetic !== piece.aesthetic
  )
    score -= 6
  if (state.style.categories?.includes(piece.category)) score += 7
  if (
    piece.category === 'Footwear' &&
    state.style.footwear &&
    tags
      .toLowerCase()
      .includes(state.style.footwear.toLowerCase().replace(/s$/, ''))
  )
    score += 18
  if (
    piece.category === 'Accessories' &&
    state.style.accessories &&
    tags
      .toLowerCase()
      .includes(state.style.accessories.toLowerCase().replace(/s$/, ''))
  )
    score += 18
  if (piece.source === 'Secondhand' && prefs.source === 'Secondhand first')
    score += 6
  if (piece.aesthetic === prefs.aesthetic) score += 20
  else if (family) score += 7
  if (occasionMatches[prefs.occasion]?.test(tags)) score += 7
  if (paletteMatches[prefs.palette]?.test(piece.color)) score += 12
  if (state.style.brands.includes(piece.brand)) score += 15
  if (tokens.includes(state.style.silhouette.toLowerCase())) score += 7
  if (state.style.size === piece.size) score += 5
  if (state.saved.includes(piece.id)) score += 4
  if (influences.some((word) => tokens.includes(word))) score += 9
  if (similar.some((r) => r.color === piece.color)) score += 10
  if (
    similar.some((r) =>
      r.name
        .toLowerCase()
        .split(/[\s-]+/)
        .some((w) => w.length > 3 && tokens.includes(w)),
    )
  )
    score += 10
  if (similar.some((r) => r.id === piece.id)) score += 8
  if (previous.some((r) => r.id === piece.id)) score -= 16
  if (!required.includes(piece.category) && !similar.length) score -= 27
  if (
    !required.includes(piece.category) &&
    similar.length &&
    !similar.some(
      (r) =>
        r.id === piece.id ||
        r.color === piece.color ||
        r.aesthetic === piece.aesthetic,
    )
  )
    score -= 25
  return score - piece.price / 8
}

// Independent category scores let us keep the best partial look at each cost
// without exploring the full Cartesian product of garments.
export function recommend(
  state: State,
  pool: Piece[],
  prefs: Preferences,
  references: Piece[],
  previous: Piece[] = [],
  cheapest = false,
): Recommendation {
  type Choice = { pieces: Piece[]; score: number }
  let partial = new Map<number, Choice>([[0, { pieces: [], score: 0 }]])
  const available = availablePieces(state, pool, prefs)
  let minimum = 0
  for (const category of categories) {
    const lock = prefs.exact
      ? references.find((x) => x.category === category)
      : undefined
    // A similar alternative to a single jacket or bag still needs that slot.
    const singleReference =
      references.length === 1 && references[0].category === category
    const mandatory = required.includes(category) || !!lock || singleReference
    if (
      !mandatory &&
      category === 'Outerwear' &&
      prefs.occasion === 'Warm weather'
    )
      continue
    if (
      !mandatory &&
      category === 'Accessories' &&
      state.style.accessories === 'Skip accessories'
    )
      continue
    const choices = available.filter(
      (x) => x.category === category && (!lock || x.id === lock.id),
    )
    if (mandatory && !choices.length) {
      const issue = lock
        ? 'Your filters exclude ' +
          lock.name +
          '. Try similar alternatives or clear a filter.'
        : 'No ' +
          category.toLowerCase() +
          ' match your filters. Try another source or add a piece you own.'
      return { pieces: [], minimum: 0, issue }
    }
    if (mandatory) minimum += Math.min(...choices.map((x) => x.price))
    const next = new Map<number, Choice>(mandatory ? [] : partial)
    for (const x of choices) {
      const score = scorePiece(state, x, prefs, references, previous)
      for (const [cost, look] of partial) {
        const cents = cost + Math.round(x.price * 100)
        if (cents > Math.round(prefs.budget * 100)) continue
        const nextScore = look.score + score
        if ((next.get(cents)?.score ?? -Infinity) >= nextScore) continue
        next.set(cents, { pieces: [...look.pieces, x], score: nextScore })
      }
    }
    partial = next
  }
  const best = [...partial].sort(([a, one], [b, two]) =>
    cheapest ? a - b || two.score - one.score : two.score - one.score || a - b,
  )[0]
  return {
    pieces: best?.[1].pieces ?? [],
    minimum: Math.round(minimum * 100) / 100,
  }
}

async function loadPhoto(src: string) {
  const img = new Image()
  img.src = src
  await img.decode()
  return img
}

// Sample the center of a reference to suggest a broad color family locally.
export async function samplePalette(src: string) {
  const img = await loadPhoto(src)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext('2d')
  if (!ctx) return 'Anything goes'
  ctx.drawImage(
    img,
    img.naturalWidth * 0.2,
    img.naturalHeight * 0.1,
    img.naturalWidth * 0.6,
    img.naturalHeight * 0.8,
    0,
    0,
    32,
    32,
  )
  const data = ctx.getImageData(0, 0, 32, 32).data
  let muted = 0,
    bright = 0
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2])
    const delta = max - Math.min(data[i], data[i + 1], data[i + 2])
    if (delta < 24) muted++
    if (delta > 92 && max > 150) bright++
  }
  if (bright > 115) return 'Bright accents'
  if (muted > 700) return 'Monochrome'
  return 'Earth tones'
}

// Render a board of the actual selected pieces for the local community feed.
export async function lookPreview(pieces: Piece[]) {
  const images = await Promise.all(pieces.map((x) => loadPhoto(x.image)))
  const canvas = document.createElement('canvas')
  canvas.width = 800
  canvas.height = 960
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Image preview unavailable.')
  ctx.fillStyle = '#f8f8f5'
  ctx.fillRect(0, 0, 800, 960)
  const left = Math.ceil(images.length / 2)
  images.forEach((img, i) => {
    const height = (960 - 8) / (i < left ? left : images.length - left)
    const row = i < left ? i : i - left
    const width = 388
    const h = height - 8
    const scale = Math.min(width / img.naturalWidth, h / img.naturalHeight)
    const dw = img.naturalWidth * scale,
      dh = img.naturalHeight * scale
    ctx.drawImage(
      img,
      (i < left ? 8 : 404) + (width - dw) / 2,
      8 + row * height + (h - dh) / 2,
      dw,
      dh,
    )
  })
  return canvas.toDataURL('image/jpeg', 0.8)
}
