import { listings, posts, type Listing, type Post } from './data'

export type Profile = { styles: string[]; occasion: string; budget: number }
export type Swaps = Record<string, Record<string, string>>
export const blankProfile: Profile = {
  styles: [],
  occasion: 'Everyday',
  budget: 0,
}

export const styles = [
  { name: 'Streetwear', look: posts[2] },
  { name: 'Romantic', look: posts[1] },
  { name: 'Tailored', look: posts[4] },
  { name: 'Vintage', look: posts[0] },
  { name: 'Sporty', look: posts[5] },
  { name: 'Minimal', look: posts[6] },
]
export const occasions = [
  'Everyday',
  'Work',
  'Date night',
  'Going out',
  'Weekend',
  'Travel',
]
export const budgets = [75, 150, 250, 0]

// Editorial rules for the prototype. No personal data is sent to a model.
const guides: Record<
  string,
  { styles: string[]; events: string[]; tip: string }
> = {
  'post-1': {
    styles: ['Vintage', 'Minimal'],
    events: ['Everyday', 'Date night', 'Going out'],
    tip: 'Keep the jacket open so the white tee breaks up the dark leather. Let the denim fall just over the shoes.',
  },
  'post-2': {
    styles: ['Romantic', 'Vintage'],
    events: ['Date night', 'Weekend'],
    tip: 'Tuck just the front of the chunky knit into the skirt. A slim flat keeps the soft layers from feeling heavy.',
  },
  'post-3': {
    styles: ['Streetwear', 'Sporty'],
    events: ['Everyday', 'Going out', 'Weekend'],
    tip: 'Make the red jacket the focal point. Pair it with faded denim and a plain tee, then echo the stripes in your sneakers.',
  },
  'post-4': {
    styles: ['Minimal', 'Sporty'],
    events: ['Travel', 'Weekend', 'Everyday'],
    tip: 'Leave a little white tee showing below the jacket. Roll the denim once to show the suede shoes.',
  },
  'post-5': {
    styles: ['Tailored', 'Minimal'],
    events: ['Work', 'Going out', 'Date night'],
    tip: 'Use a fitted white tee under the blazer. Tuck it in to define the waist and keep the line of the long skirt clean.',
  },
  'post-6': {
    styles: ['Sporty', 'Streetwear'],
    events: ['Weekend', 'Travel'],
    tip: 'Let the camo do the work. A charcoal hoodie picks up the darker tones and white sneakers lighten the silhouette.',
  },
  'post-7': {
    styles: ['Minimal', 'Romantic'],
    events: ['Everyday', 'Going out', 'Weekend'],
    tip: 'Start with a plain tee and wide denim. Carry the burgundy bag high under your arm for a single pop of color.',
  },
  'post-8': {
    styles: ['Streetwear', 'Vintage'],
    events: ['Weekend', 'Travel', 'Going out'],
    tip: 'Match the tee to the varsity sleeves. Keep the jacket unbuttoned and let the wide jeans just graze the shoes.',
  },
  'post-9': {
    styles: ['Tailored', 'Vintage'],
    events: ['Work', 'Travel', 'Everyday'],
    tip: 'Push the shirt cuffs up to your elbows and tuck one side at the waist. Black boots sharpen the relaxed denim.',
  },
  'post-10': {
    styles: ['Minimal', 'Romantic'],
    events: ['Weekend', 'Everyday', 'Date night'],
    tip: 'Cuff the jeans just above the ankle so the flats are visible. A neat tuck balances the wider leg.',
  },
  'post-11': {
    styles: ['Streetwear', 'Vintage'],
    events: ['Everyday', 'Travel', 'Going out'],
    tip: 'Let the tee sit at your waistband with a loose front tuck. The muted sneakers leave room for the graphic.',
  },
  'post-12': {
    styles: ['Tailored', 'Romantic'],
    events: ['Date night', 'Work', 'Going out'],
    tip: 'Balance the cropped jacket with high-waisted trousers. Repeat the dark leather in your shoes or bag.',
  },
}
export const tipFor = (look: Post) =>
  guides[look.id]?.tip ??
  'Start with the piece you like most and build around its colors.'
const byId = new Map(listings.map((item) => [item.id, item]))

export function piecesFor(
  look: Post,
  swaps: Record<string, string> = {},
): Listing[] {
  return (look.items ?? []).flatMap((id) => {
    const piece = byId.get(swaps[id]) ?? byId.get(id)
    return piece ? [piece] : []
  })
}

export function estimate(
  look: Post,
  owned: string[],
  swaps?: Record<string, string>,
) {
  return piecesFor(look, swaps).reduce(
    (sum, item) => sum + (owned.includes(item.id) ? 0 : item.price),
    0,
  )
}

export function recommend(
  profile: Profile,
  owned: string[],
  allSwaps: Swaps = {},
) {
  return posts
    .slice(0, 12)
    .map((look) => {
      const guide = guides[look.id]
      const remaining = estimate(look, owned, allSwaps[look.id])
      const matched = profile.styles.filter((style) =>
        guide.styles.includes(style),
      ).length
      const eventFits = guide.events.includes(profile.occasion)
      const ready = piecesFor(look, allSwaps[look.id]).filter((item) =>
        owned.includes(item.id),
      ).length
      const overBudget = profile.budget > 0 && remaining > profile.budget
      const score =
        (overBudget ? -100 : 0) +
        matched * 8 +
        (eventFits ? 6 : 0) +
        ready * 2 +
        (profile.styles.some(
          (style) => styles.find((x) => x.name === style)?.look.id === look.id,
        )
          ? 1
          : 0)
      return { look, score }
    })
    .sort((a, b) => b.score - a.score)
    .map((result) => result.look)
}
