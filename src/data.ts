export type Listing = {
  id: string
  name: string
  brand: string
  category: string
  price: number
  originalPrice?: number
  size: string
  condition: string
  color: string
  aesthetic: string
  seller: string
  image: string
  verified: string
  trade: boolean
  location: string
  description: string
  owned?: boolean
  views: number
  offersEnabled?: boolean
  purchasesEnabled?: boolean
  measurements?: string
  tradePreferences?: string
  photos?: string[]
  sold?: boolean
}
export type Post = {
  sourceUrl?: string
  id: string
  title: string
  image: string
  aesthetic: string
  user: string
  likes: number
  items?: string[]
  brands?: string[]
  remixOf?: string
  type: 'outfit' | 'inspiration' | 'find'
  price: number
}
export type Brand = {
  name: string
  country: string
  aesthetic: string
  range: string
  description: string
  website: string
}
export const image = (name: string) => `/images/${name}.jpg`
export const aesthetics = [
  'Archive',
  'Japanese streetwear',
  'Avant-garde',
  'Underground',
  'Grunge',
  'Y2K',
  'Vintage Americana',
  'Punk',
  'Gothic',
  'Minimalism',
  'Workwear',
  'Gorpcore',
  'Techwear',
  'Skater',
]
export const sellers = [
  {
    id: 'noah',
    name: 'Noah Kim',
    handle: 'noah.archive',
    location: 'Brooklyn, NY',
    image: image('street-12'),
    bio: 'Good clothes deserve a second chapter. Collecting workwear, Japanese labels, and things that age well.',
    aesthetic: 'Workwear / Archive',
    rating: 4.9,
    sales: 128,
  },
  {
    id: 'maya',
    name: 'Maya Chen',
    handle: 'mayascloset',
    location: 'Los Angeles, CA',
    image: image('street-11'),
    bio: 'A little vintage, a little unexpected. Finding my own form.',
    aesthetic: 'Minimalism / Vintage',
    rating: 4.9,
    sales: 94,
  },
  ...[
    'Alex Rivera',
    'Sam Okafor',
    'Jules Park',
    'Riley Morgan',
    'Sage Williams',
    'Kai Tanaka',
    'Charlie Brooks',
    'Amara Davis',
  ].map((name, i) => ({
    id: `seller-${i}`,
    name,
    handle: [
      'alex.r',
      'sam.wears',
      'jules.jpg',
      'riley.studio',
      'sage.finds',
      'kai.archive',
      'charlie.b',
      'amara.style',
    ][i],
    location: ['Chicago, IL', 'London, UK', 'New York, NY', 'Toronto, CA'][
      i % 4
    ],
    image: image('street-' + [14, 10, 7, 18, 13, 17, 16, 1][i]),
    bio: 'Thoughtfully collected. Always worn with a story.',
    aesthetic: aesthetics[i],
    rating: 4.6 + (i % 4) * 0.1,
    sales: 24 + i * 17,
  })),
]
const products: [string, string, string, number, string, string][] = [
  ['Detroit canvas jacket', 'Carhartt', 'Outerwear', 85, 'jacket', 'Workwear'],
  [
    '501 straight-leg denim',
    'Levi’s',
    'Bottoms',
    38,
    'denim',
    'Vintage Americana',
  ],
  ['Silver mesh runners', 'Salomon', 'Footwear', 95, 'sneaker', 'Gorpcore'],
  ['Leather derby boots', 'Dr. Martens', 'Footwear', 65, 'boot', 'Punk'],
  ['Essential cotton tee', 'Uniqlo', 'Tops', 12, 'tee', 'Minimalism'],
  ['Textured wool knit', 'COS', 'Tops', 42, 'knit', 'Minimalism'],
  ['Oversized poplin shirt', 'Acne Studios', 'Tops', 78, 'shirt', 'Archive'],
  ['Everyday shoulder bag', 'Baggu', 'Accessories', 24, 'bag', 'Y2K'],
  [
    'Paneled moto jacket',
    'Our Legacy',
    'Outerwear',
    145,
    'coat',
    'Avant-garde',
  ],
  ['Heavyweight zip hoodie', 'Stüssy', 'Outerwear', 58, 'hoodie', 'Skater'],
  ['Double knee work pants', 'Dickies', 'Bottoms', 32, 'denim', 'Workwear'],
  ['Vintage leather jacket', 'Vintage', 'Outerwear', 92, 'jacket', 'Grunge'],
  ['Classic white tee', 'Muji', 'Tops', 9, 'tee', 'Minimalism'],
  [
    'Relaxed oxford shirt',
    'Ralph Lauren',
    'Tops',
    28,
    'shirt',
    'Vintage Americana',
  ],
  ['Canvas day pack', 'Patagonia', 'Accessories', 35, 'bag', 'Gorpcore'],
  [
    'Archive knit sweater',
    'Comme des Garçons',
    'Tops',
    160,
    'knit',
    'Japanese streetwear',
  ],
  ['Black platform boots', 'Dr. Martens', 'Footwear', 88, 'boot', 'Gothic'],
  ['Suede low sneakers', 'Adidas', 'Footwear', 48, 'sneaker', 'Underground'],
  ['Technical shell jacket', 'Arc’teryx', 'Outerwear', 185, 'coat', 'Techwear'],
  ['Washed graphic tee', 'Brain Dead', 'Tops', 25, 'tee', 'Punk'],
  [
    'Wide-leg selvedge jeans',
    'Uniqlo',
    'Bottoms',
    28,
    'denim',
    'Japanese streetwear',
  ],
  ['Mohair blend cardigan', 'Our Legacy', 'Tops', 110, 'knit', 'Archive'],
  [
    'Vintage varsity jacket',
    'Vintage',
    'Outerwear',
    54,
    'jacket',
    'Vintage Americana',
  ],
  ['Nylon crescent bag', 'Baggu', 'Accessories', 22, 'bag', 'Minimalism'],
  ['Club terrace sneakers', 'Adidas', 'Footwear', 39, 'sneaker', 'Skater'],
  ['Boxy short sleeve shirt', 'COS', 'Tops', 24, 'shirt', 'Avant-garde'],
  ['Faded charcoal denim', 'Diesel', 'Bottoms', 46, 'denim', 'Y2K'],
  ['Sun-faded cotton hoodie', 'Champion', 'Outerwear', 18, 'hoodie', 'Grunge'],
  ['Lace-up leather boots', 'Timberland', 'Footwear', 52, 'boot', 'Workwear'],
  ['Ribbed wool pullover', 'Muji', 'Tops', 20, 'knit', 'Minimalism'],
  ['Nylon hiking pack', 'The North Face', 'Accessories', 29, 'bag', 'Gorpcore'],
  [
    'Draped cotton shirt',
    'Yohji Yamamoto',
    'Tops',
    195,
    'shirt',
    'Avant-garde',
  ],
  ['Six-panel canvas cap', 'Carhartt', 'Accessories', 14, 'cap', 'Workwear'],
  ['Zip utility jacket', 'Nike ACG', 'Outerwear', 68, 'jacket', 'Techwear'],
  ['Original graphic tee', 'Stüssy', 'Tops', 29, 'tee', 'Japanese streetwear'],
  ['Wide-leg faded denim', 'Vintage', 'Bottoms', 26, 'denim', 'Underground'],
  ['Contrast stitch hoodie', 'Brain Dead', 'Outerwear', 49, 'hoodie', 'Skater'],
  ['Lug sole leather boot', 'Camper', 'Footwear', 70, 'boot', 'Gothic'],
  ['Cotton canvas tote', 'Baggu', 'Accessories', 10, 'bag', 'Y2K'],
  ['Cable knit vest', 'Ralph Lauren', 'Tops', 22, 'knit', 'Vintage Americana'],
  ['Relaxed carpenter pants', 'Dickies', 'Bottoms', 21, 'denim', 'Workwear'],
  [
    'Minimal leather sneaker',
    'Adidas',
    'Footwear',
    16,
    'sneaker',
    'Minimalism',
  ],
  ['Relaxed black blazer', 'COS', 'Outerwear', 48, 'coat', 'Minimalism'],
  ['Washed black long skirt', 'Vintage', 'Bottoms', 22, 'denim', 'Minimalism'],
  ['Black riding boots', 'Vintage', 'Footwear', 28, 'boot', 'Minimalism'],
  ['Pleated wide trousers', 'COS', 'Bottoms', 39, 'Cream', 'Minimalism'],
  ['Linen maxi skirt', 'Vintage', 'Bottoms', 32, 'White', 'Minimalism'],
  ['Camo cargo pants', 'Dickies', 'Bottoms', 29, 'Olive', 'Skater'],
  ['Bow ballet flats', 'Camper', 'Footwear', 18, 'Black', 'Y2K'],
  ['Mini clasp handbag', 'Vintage', 'Accessories', 26, 'Black', 'Archive'],
  ['Merino V-neck cardigan', 'Uniqlo', 'Tops', 23, 'Burgundy', 'Minimalism'],
  ['Suede moccasins', 'Vintage', 'Footwear', 32, 'Brown', 'Workwear'],
  ['Distressed wide jeans', 'Diesel', 'Bottoms', 59, 'Black', 'Grunge'],
  ['Striped racing jacket', 'Vintage', 'Outerwear', 72, 'Red', 'Y2K'],
  ['Cropped leather biker', 'Vintage', 'Outerwear', 84, 'Black', 'Punk'],
  ['Washed knee jeans', 'Vintage', 'Bottoms', 24, 'Blue', 'Grunge'],
  ['Moc toe derby shoes', 'Dr. Martens', 'Footwear', 52, 'Black', 'Archive'],
]
const swatches: [number, string][] = [
  [1, 'Brown'],
  [11, 'Indigo'],
  [2, 'Silver'],
  [12, 'Burgundy'],
  [10, 'White'],
  [7, 'Cream'],
  [13, 'Blue'],
  [5, 'Burgundy'],
  [57, 'Black'],
  [14, 'Black'],
  [15, 'Brown'],
  [16, 'Brown'],
  [17, 'Cream'],
  [18, 'Blue'],
  [19, 'Navy'],
  [20, 'Black'],
  [21, 'Black'],
  [22, 'Black'],
  [6, 'Olive'],
  [23, 'Black'],
  [24, 'Indigo'],
  [25, 'Olive'],
  [26, 'Black'],
  [27, 'Black'],
  [28, 'White'],
  [29, 'Cream'],
  [30, 'Black'],
  [9, 'Red'],
  [31, 'Brown'],
  [32, 'Cream'],
  [33, 'Olive'],
  [34, 'White'],
  [35, 'Navy'],
  [45, 'Olive'],
  [37, 'Gray'],
  [38, 'Blue'],
  [39, 'Olive'],
  [40, 'Black'],
  [41, 'Cream'],
  [42, 'Navy'],
  [43, 'Brown'],
  [44, 'Cream'],
  [46, 'Black'],
  [47, 'Black'],
  [48, 'Black'],
  [49, 'Cream'],
  [50, 'White'],
  [51, 'Olive'],
  [52, 'Black'],
  [53, 'Black'],
  [54, 'Burgundy'],
  [55, 'Brown'],
  [56, 'Black'],
  [36, 'Red'],
  [3, 'Black'],
  [4, 'Blue'],
  [8, 'Black'],
]
export const listings: Listing[] = products.map(
  ([name, brand, category, price, , aesthetic], i) => ({
    id: `item-${i + 1}`,
    name,
    brand,
    category,
    price,
    originalPrice: i < 10 ? Math.round(price * 1.3) : undefined,
    size:
      category === 'Footwear'
        ? ['US 8', 'US 9', 'US 10'][i % 3]
        : category === 'Accessories'
          ? 'One size'
          : ['M', 'L', 'S', 'XL'][i % 4],
    condition: ['Very good', 'Good', 'Like new'][i % 3],
    color: swatches[i][1],
    aesthetic,
    seller: sellers[i % 10].id,
    image: '/collection/piece-' + swatches[i][0] + '.webp',
    verified:
      i % 7 === 0
        ? 'Physical review'
        : i % 4 === 0
          ? 'Pending review'
          : 'Photo reviewed',
    trade: i % 4 !== 0,
    location: sellers[i % 10].location,
    description: [
      `A ${swatches[i][1].toLowerCase()} ${name.toLowerCase()} from ${brand}. Light wear along the edges with plenty of texture left in the fabric.`,
      `From my own rotation. The ${swatches[i][1].toLowerCase()} finish has softened with wear. I’m selling it to make room in my closet.`,
      `I’ve only worn these a couple of times. The ${swatches[i][1].toLowerCase()} finish still looks fresh and the stitching is intact.`,
    ][i % 3],
    owned: false,
    views: 68 + i * 13,
    purchasesEnabled: true,
    offersEnabled: true,
  }),
)
const lookbook: [
  string,
  number,
  string,
  number,
  number,
  number,
  Post['type'],
  number[],
][] = [
  [
    'Leather and loose denim',
    1,
    'Vintage Americana',
    0,
    482,
    185,
    'outfit',
    [12, 5, 36, 57],
  ],
  ['Sunday in Paris', 8, 'Minimalism', 1, 327, 96, 'outfit', [6, 47, 49, 24]],
  ['Pit stop in SoHo', 4, 'Y2K', 2, 218, 125, 'outfit', [54, 5, 56, 18, 33]],
  [
    'Coffee run',
    5,
    'Japanese streetwear',
    7,
    189,
    144,
    'outfit',
    [34, 13, 53, 52, 39],
  ],
  [
    'Archive tailoring',
    3,
    'Minimalism',
    4,
    743,
    2200,
    'outfit',
    [43, 5, 44, 45, 50],
  ],
  ['Camo at the park', 9, 'Skater', 6, 295, 87, 'outfit', [10, 13, 48, 42]],
  ['Oxblood on repeat', 2, 'Y2K', 5, 671, 24, 'find', [13, 21, 18, 8]],
  [
    'Varsity season',
    6,
    'Vintage Americana',
    3,
    156,
    98,
    'outfit',
    [23, 13, 21, 18],
  ],
  ['Steel blue stripes', 10, 'Archive', 9, 278, 82, 'outfit', [7, 53, 45, 39]],
  ['Ballet flats and denim', 7, 'Y2K', 8, 94, 18, 'find', [13, 36, 49]],
  ['Record store haul', 11, 'Underground', 7, 134, 42, 'find', [20, 36, 18]],
  [
    'Flowers on the way home',
    12,
    'Minimalism',
    4,
    519,
    169,
    'outfit',
    [55, 13, 46, 57, 24],
  ],
  [
    'Concrete and khaki',
    -13,
    'Workwear',
    0,
    281,
    95,
    'outfit',
    [9, 35, 41, 42, 33],
  ],
  ['City miles', -15, 'Skater', 6, 142, 46, 'find', [13, 53, 18]],
  [
    'Monochrome tailoring',
    -3,
    'Avant-garde',
    2,
    198,
    249,
    'outfit',
    [43, 32, 53, 57],
  ],
  [
    'Denim layers',
    -14,
    'Vintage Americana',
    8,
    105,
    85,
    'inspiration',
    [14, 2, 25],
  ],
  [
    'Flash of red',
    -4,
    'Japanese streetwear',
    1,
    169,
    38,
    'find',
    [28, 13, 56, 25],
  ],
  ['Graphic tee rotation', -18, 'Punk', 5, 87, 49, 'inspiration', [20, 36, 38]],
  [
    'Barcelona after dark',
    -10,
    'Archive',
    3,
    92,
    215,
    'inspiration',
    [12, 14, 11, 29],
  ],
  [
    'Off duty in Milan',
    -1,
    'Avant-garde',
    9,
    378,
    256,
    'inspiration',
    [7, 43, 46, 49, 50],
  ],
]
export const posts: Post[] = lookbook.map(
  ([title, photo, aesthetic, author, likes, price, type, ids], index) => ({
    id: 'post-' + (index + 1),
    title,
    image:
      photo > 0
        ? '/collection/look-' + photo + '.webp'
        : image('street-' + Math.abs(photo)),
    user: sellers[author].id,
    likes,
    aesthetic,
    type,
    price,
    items: ids.map((n) => 'item-' + n),
    brands: [...new Set(ids.map((n) => listings[n - 1].brand))],
  }),
)
export const outfits = posts.map((post, i) => ({
  id: 'outfit-' + (i + 1),
  name: post.title,
  postId: post.id,
  items: post.items!,
  creator: post.user,
}))
const brandData: [string, string, string, string, string][] = [
  [
    'Carhartt',
    'United States',
    'Workwear',
    '$20–180',
    'https://www.carhartt.com',
  ],
  [
    'Levi’s',
    'United States',
    'Vintage Americana',
    '$30–150',
    'https://www.levi.com',
  ],
  ['Our Legacy', 'Sweden', 'Archive', '$90–650', 'https://www.ourlegacy.com'],
  [
    'Comme des Garçons',
    'Japan',
    'Japanese streetwear',
    '$80–900',
    'https://www.comme-des-garcons.com',
  ],
  ['Uniqlo', 'Japan', 'Minimalism', '$10–120', 'https://www.uniqlo.com'],
  ['COS', 'United Kingdom', 'Minimalism', '$35–350', 'https://www.cos.com'],
  ['Stüssy', 'United States', 'Skater', '$40–280', 'https://www.stussy.com'],
  ['Salomon', 'France', 'Gorpcore', '$80–250', 'https://www.salomon.com'],
  [
    'Dr. Martens',
    'United Kingdom',
    'Punk',
    '$80–250',
    'https://www.drmartens.com',
  ],
  ['Baggu', 'United States', 'Y2K', '$14–100', 'https://www.baggu.com'],
  [
    'Acne Studios',
    'Sweden',
    'Archive',
    '$100–900',
    'https://www.acnestudios.com',
  ],
  [
    'Dickies',
    'United States',
    'Workwear',
    '$25–120',
    'https://www.dickies.com',
  ],
  [
    'Patagonia',
    'United States',
    'Gorpcore',
    '$40–450',
    'https://www.patagonia.com',
  ],
  [
    'Brain Dead',
    'United States',
    'Underground',
    '$35–300',
    'https://wearebraindead.com',
  ],
  ['Adidas', 'Germany', 'Skater', '$35–200', 'https://www.adidas.com'],
  [
    'Yohji Yamamoto',
    'Japan',
    'Avant-garde',
    '$150–1500',
    'https://www.yohjiyamamoto.co.jp',
  ],
  ['Muji', 'Japan', 'Minimalism', '$10–150', 'https://www.muji.com'],
  ['Diesel', 'Italy', 'Y2K', '$50–600', 'https://www.diesel.com'],
  [
    'Nike ACG',
    'United States',
    'Techwear',
    '$40–350',
    'https://www.nike.com/acg',
  ],
  [
    'Ralph Lauren',
    'United States',
    'Vintage Americana',
    '$40–600',
    'https://www.ralphlauren.com',
  ],
]
export const brands: Brand[] = brandData.map(
  ([name, country, aesthetic, range, website]) => ({
    name,
    country,
    aesthetic,
    range,
    website,
    description: `Explore ${name} through the ${aesthetic.toLowerCase()} pieces our community is wearing and passing on. Price ranges are illustrative retail estimates, not a live catalog.`,
  }),
)
export const initialBoards = [
  'Everyday inspiration',
  'Summer fits',
  'Archive fashion',
  'Wishlist',
  'Under $100',
  'Winter wardrobe',
  'Dream pieces',
  'Earth tones',
  'Off-duty',
  'Thrift treasures',
].map((name, i) => ({
  id: `board-${i + 1}`,
  name,
  private: i === 3,
  items: [posts[i].id, posts[i + 5].id, listings[i].id],
}))
export const initialOffers = Array.from({ length: 5 }, (_, i) => ({
  id: `offer-${i + 1}`,
  item: listings[i].id,
  amount: Math.round(listings[i].price * 0.8),
  status:
    i === 0
      ? 'Pending'
      : i === 1
        ? 'Countered'
        : i === 2
          ? 'Accepted'
          : i === 3
            ? 'Declined'
            : 'Pending',
  from: sellers[i + 1].id,
  expires: new Date(Date.now() + 86400000 * 2).toISOString(),
  history: [`Offer submitted for $${Math.round(listings[i].price * 0.8)}`],
}))
export const tradeSteps = [
  'Proposed',
  'Agreed',
  'Shipping instructions',
  'At verification center',
  'Inspection approved',
  'Exchanged',
  'Completed',
]
export const initialTrades = Array.from({ length: 5 }, (_, i) => ({
  id: `trade-${i + 1}`,
  giving: ['item-2', 'item-4', 'item-6', 'item-10', 'item-15'][i],
  wanting: ['item-3', 'item-8', 'item-12', 'item-14', 'item-18'][i],
  extraItems: [] as string[],
  cash: 0,
  step: i,
  status: 'Active',
  reviewed: false,
  history: ['Demo trade created'],
}))
export const initialConversations = sellers.slice(0, 5).map((seller, i) => ({
  id: `chat-${i + 1}`,
  seller: seller.id,
  item: listings[i].id,
  blocked: false,
  messages: [
    {
      id: `m-${i}-1`,
      text: [
        'Hey! Is the jacket still available?',
        'Would you consider a trade for my knit?',
        'Thanks for the measurements. Really helpful.',
        'Love how you styled this piece.',
        'Your offer is ready to review.',
      ][i],
      mine: false,
      time: '10:42 AM',
    },
    {
      id: `m-${i}-2`,
      text: [
        'Yes, it is! Happy to send more photos.',
        'Definitely. Send a protected trade request.',
        'Of course. Let me know if you need anything else.',
        'Thank you! It’s one of my favorite finds.',
        'Thanks, I’ll take a look.',
      ][i],
      mine: true,
      time: '10:45 AM',
    },
  ],
}))
