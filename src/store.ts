import { createContext, useContext } from 'react'
import { config } from './config'
import {
  initialBoards,
  initialConversations,
  initialOffers,
  initialTrades,
  listings as seedListings,
  posts as seedPosts,
} from './data'
import type { Listing, Post } from './data'

export type StyleProfile = {
  categories?: string[]
  footwear?: string
  accessories?: string
  dislikes?: string[]
  experience: string
  aesthetics: string[]
  brands: string[]
  budget: number
  influences: string
  size: string
  colors: string
  silhouette: string
  preference: string
  reference?: string
  referenceImage?: string
  complete: boolean
}
export type Board = {
  owner?: string
  id: string
  name: string
  private: boolean
  items: string[]
}
export type Offer = (typeof initialOffers)[number] & {
  turn?: 'me' | 'other'
  saleCompleted?: boolean
}
export type Review = {
  rating: number
  shipping: number
  communication: number
  condition: number
  comment: string
}
export type Trade = (typeof initialTrades)[number] & {
  review?: Review
  otherReview?: Review
}
export type Conversation = (typeof initialConversations)[number]
export type BrandRequest = {
  id: string
  name: string
  website: string
  social: string
  notes: string
  status: string
}
export type WardrobeItem = {
  id: string
  name: string
  brand: string
  category: string
  color: string
  size: string
  condition: string
  notes: string
  image: string
}
export type State = {
  likes: string[]
  saved: string[]
  hidden: string[]
  viewed: string[]
  following: string[]
  followedBrands: string[]
  reposts: string[]
  boards: Board[]
  offers: Offer[]
  trades: Trade[]
  conversations: Conversation[]
  listings: Listing[]
  posts: Post[]
  wardrobe: WardrobeItem[]
  savedOutfits: { id: string; name: string; items: string[]; total: number }[]
  verificationRequests: {
    id: string
    item: string
    photos: Record<string, string>
    serial: string
    documentation: string
    condition: string
    status: string
  }[]
  brandRequests: BrandRequest[]
  comments: Record<string, { author: string; text: string }[]>
  notifications: string[]
  readUntil: number
  alertIds: string[]
  style: StyleProfile
  currency: keyof typeof config.currencies
  region: string
  language: string
  sizing: string
  age: string
  personalization: boolean
  profile: {
    name: string
    handle: string
    bio: string
    music: string
    image?: string
    cover?: string
    social?: string
    aesthetic?: string
  }
  imports: { type: string; value: string }[]
  checklist: string[]
  membership: string
  orders: {
    id: string
    item?: string
    name: string
    amount: number
    date: string
  }[]
  reports: { id: string; target: string; reason: string; status: string }[]
}
export const defaultStyle: StyleProfile = {
  experience: '',
  aesthetics: [],
  brands: [],
  budget: 100,
  influences: '',
  size: 'M',
  colors: 'Earth tones',
  silhouette: 'Relaxed',
  preference: 'Secondhand first',
  complete: false,
}
export const initial: State = {
  likes: [],
  saved: [],
  hidden: [],
  viewed: [],
  following: ['noah', 'maya'],
  followedBrands: [],
  reposts: [],
  boards: initialBoards,
  offers: initialOffers,
  trades: initialTrades,
  conversations: initialConversations,
  listings: seedListings,
  posts: seedPosts,
  wardrobe: seedListings.slice(12, 15).map((x) => ({
    id: `wardrobe-${x.id}`,
    name: x.name,
    brand: x.brand,
    category: x.category,
    color: x.color,
    size: x.size,
    condition: x.condition,
    notes: 'Already in my rotation.',
    image: x.image,
  })),
  savedOutfits: [],
  verificationRequests: [],
  brandRequests: [],
  comments: {},
  readUntil: 0,
  alertIds: [],
  notifications: [
    'Welcome to FORM. Find your own kind of style.',
    'Noah added a new piece to their archive.',
    'You have 2 demo offers waiting for a response.',
  ],
  style: defaultStyle,
  currency: 'USD',
  region: 'United States',
  language: 'English',
  sizing: 'US',
  age: '18+',
  personalization: true,
  profile: {
    name: 'Alex Taylor',
    handle: 'alex.inform',
    bio: 'Finding the good in secondhand. Workwear, earth tones, and whatever feels like me.',
    music: 'https://open.spotify.com/search/Nujabes%20Feather',
  },
  imports: [],
  checklist: [],
  membership: 'Free',
  orders: [],
  reports: [],
}

export function restoreState(raw: string): State {
  const state: State = { ...initial, ...JSON.parse(raw) }
  // The first catalog used /images/ for every item. Only replace those
  // demo assets, leaving local uploads and the current catalog untouched.
  const pieces = new Map(seedListings.map((item) => [item.id, item]))
  const legacy = (item: Listing) =>
    item.seller !== 'me' &&
    pieces.has(item.id) &&
    item.image.startsWith('/images/')
  if (!state.listings.some(legacy)) return state

  const existing = new Set(state.listings.map((item) => item.id))
  const listings = state.listings.map((item) => {
    if (!legacy(item)) return item
    const fresh = pieces.get(item.id)!
    return {
      ...fresh,
      ...item,
      image: fresh.image,
      color: fresh.color,
      size: fresh.category === 'Accessories' ? fresh.size : item.size,
    }
  })
  // Add only the expansion, without bringing back removed pieces or wardrobe entries.
  for (const item of seedListings.slice(42)) {
    if (!existing.has(item.id)) listings.push(item)
  }
  const posts = state.posts.map((post) => {
    if (post.user === 'me' || !post.image.startsWith('/images/')) return post
    const fresh = seedPosts.find((p) => p.id === post.id)
    return fresh ? { ...post, ...fresh } : post
  })
  const wardrobe = state.wardrobe.map((item) => {
    const fresh = initial.wardrobe.find((w) => w.id === item.id)
    return fresh && item.image.startsWith('/images/')
      ? { ...item, image: fresh.image, color: fresh.color }
      : item
  })
  return { ...state, listings, posts, wardrobe }
}

export function personalBoardItems(boards: Board[]) {
  return new Set(
    boards.filter((b) => !b.owner || b.owner === 'me').flatMap((b) => b.items),
  )
}

type Store = {
  state: State
  update: (action: (previous: State) => State) => void
  toast: (message: string) => void
  money: (amount: number) => string
  toggle: (
    key:
      'likes' | 'saved' | 'following' | 'followedBrands' | 'reposts' | 'hidden',
    id: string,
  ) => void
  notice: string
}
export const Context = createContext<Store | null>(null)
export function useStore() {
  const value = useContext(Context)
  if (!value) throw new Error('StoreProvider required')
  return value
}
export const uid = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
export async function readImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/'))
    throw new Error('Please choose an image file.')
  if (file.size > 4 * 1024 * 1024)
    throw new Error('Choose an image under 4 MB for this local preview.')
  const source = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    const ratio = Math.min(
      1,
      1152 / Math.max(image.naturalHeight, image.naturalWidth),
    )
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
    const context = canvas.getContext('2d')
    if (!context) throw new Error()
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.83)
  } catch {
    throw new Error('Could not open that photo. Try a JPG, PNG or WebP file.')
  } finally {
    URL.revokeObjectURL(source)
  }
}
