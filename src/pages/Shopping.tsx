import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  ZoomIn,
  ChevronDown,
  Clock,
  Eye,
  MessageCircle,
  Plus,
  Repeat2,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react'
import {
  Badge,
  DemoNote,
  Empty,
  IconButton,
  Modal,
  PageHeading,
  ProductCard,
  SaveDialog,
  Select,
  Upload,
} from '../components'
import { aesthetics, brands, sellers } from '../data'
import type { Listing } from '../data'
import { uid, useStore, readImage, type Offer } from '../store'
import { needsPhysicalReview, tradeEligible } from '../logic'
import { activity, isMine, regionFor, sellerProceeds } from './shoppingActivity'
import './shopping.css'
export { Trades } from './TradeFlow'
export function Marketplace() {
  const { state, money } = useStore()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const setQ = (value: string) =>
    setParams(value ? { q: value } : {}, { replace: true })
  const filterRef = useRef<HTMLDialogElement>(null)
  const [drawer, setDrawer] = useState(false)
  const [filters, setFilters] = useState<Record<string, string>>({})
  const upperPrice = Math.max(
    500,
    ...state.listings.map((x) => Math.ceil(x.price / 5) * 5),
  )
  const [max, setMax] = useState(upperPrice)
  const [trade, setTrade] = useState(false)
  const [verified, setVerified] = useState(false)
  const [sort, setSort] = useState('Recommended')
  useEffect(() => {
    const dialog = filterRef.current
    if (!dialog) return
    if (drawer) dialog.showModal()
    else dialog.close()
    return () => dialog.close()
  }, [drawer])
  const filtered = useMemo(() => {
    const result = state.listings.filter(
      (x) =>
        !x.sold &&
        (!q ||
          `${x.name} ${x.brand} ${x.aesthetic} ${x.category} ${x.color}`
            .toLowerCase()
            .includes(q.trim().toLowerCase())) &&
        x.price <= max &&
        (!trade || tradeEligible(x)) &&
        (!verified ||
          ['Photo reviewed', 'Physical review'].includes(x.verified)) &&
        (filters.shipping !== 'Ships to my region' ||
          regionFor(x.location) === state.region) &&
        Object.entries(filters).every(
          ([key, value]) =>
            key === 'shipping' ||
            !value ||
            value === 'All' ||
            String(x[key as keyof Listing]) === value,
        ),
    )
    if (sort === 'Price: low to high') result.sort((a, b) => a.price - b.price)
    if (sort === 'Price: high to low') result.sort((a, b) => b.price - a.price)
    if (sort === 'Most popular') result.sort((a, b) => b.views - a.views)
    // User submissions are prepended. The seeded catalog is ordered oldest first.
    if (sort === 'Recently listed') {
      const newest = (x: Listing) =>
        isMine(x) ? Number.MAX_SAFE_INTEGER : Number(x.id.split('-')[1]) || 0
      result.sort((a, b) => newest(b) - newest(a))
    }
    if (sort === 'Recommended' && state.personalization) {
      const score = (x: Listing) =>
        Number(
          state.style.brands.includes(x.brand) ||
            state.followedBrands.includes(x.brand),
        ) *
          5 +
        Number(state.style.aesthetics.includes(x.aesthetic)) * 3 +
        Number(state.style.complete && x.size === state.style.size) +
        Number(state.style.complete && x.price <= state.style.budget)
      result.sort((a, b) => score(b) - score(a))
    }
    return result
  }, [
    state.listings,
    state.style,
    state.personalization,
    state.followedBrands,
    state.region,
    q,
    max,
    trade,
    verified,
    filters,
    sort,
  ])
  function reset() {
    setFilters({})
    setMax(upperPrice)
    setTrade(false)
    setVerified(false)
    setQ('')
    setSort('Recommended')
  }
  const panel = (
    <div className="market-filters">
      <div className="section-heading">
        <h3>Find your piece</h3>
        <button className="text-button" onClick={reset}>
          Reset
        </button>
        <IconButton
          label="Close filters"
          className="filter-close"
          onClick={() => setDrawer(false)}
        >
          <X size={17} />
        </IconButton>
      </div>
      {(
        [
          ['brand', 'Brand'],
          ['category', 'Category'],
          ['size', 'Size'],
          ['condition', 'Condition'],
          ['color', 'Color'],
          ['aesthetic', 'Aesthetic'],
          ['location', 'Seller location'],
        ] as const
      ).map(([key, label]) => (
        <Select
          key={key}
          label={label}
          value={filters[key] || 'All'}
          onChange={(v) => setFilters({ ...filters, [key]: v })}
          options={[
            'All',
            ...new Set(
              state.listings
                .filter((x) => !x.sold)
                .map((x) => x[key])
                .sort((a, b) => a.localeCompare(b)),
            ),
          ]}
        />
      ))}
      <label>
        Maximum price <strong>{money(max)}</strong>
        <input
          type="range"
          min="10"
          max={upperPrice}
          step="5"
          value={max}
          onChange={(e) => setMax(Number(e.target.value))}
        />
      </label>
      <label className="check-label">
        <input
          type="checkbox"
          checked={trade}
          onChange={(e) => setTrade(e.target.checked)}
        />
        Available to trade
      </label>
      <label className="check-label">
        <input
          type="checkbox"
          checked={verified}
          onChange={(e) => setVerified(e.target.checked)}
        />
        Photo reviewed (demo)
      </label>
      <Select
        label="Shipping"
        value={filters.shipping || 'All'}
        onChange={(v) =>
          setFilters({
            ...filters,
            shipping: v,
          })
        }
        options={['All', 'Domestic only', 'Ships to my region']}
      />
      <p className="small muted">
        Sample listings ship domestically. Your region is {state.region}.{' '}
        <Link to="/settings?section=region">Change region</Link>
      </p>
      <button className="button filter-close" onClick={() => setDrawer(false)}>
        Show {filtered.length} pieces
      </button>
    </div>
  )
  return (
    <div className="page market-page">
      <PageHeading
        eyebrow="SECONDHAND · DEMO LISTINGS"
        title="Marketplace"
        description="Shop by size, set a budget or find a piece to trade."
      >
        <Link to="/offers" className="button secondary">
          Offers
        </Link>
        <Link to="/trades" className="button secondary">
          Trades
        </Link>
        <Link to="/sell" className="button">
          <Plus size={16} />
          Sell a piece
        </Link>
      </PageHeading>
      <div className="market-toolbar">
        <form
          className="search-field"
          onSubmit={(e) => {
            e.preventDefault()
            setParams(q ? { q } : {})
          }}
        >
          <Search size={18} />
          <input
            aria-label="Search marketplace"
            placeholder="Search pieces, brands, or aesthetics"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {q && (
            <IconButton
              label="Clear search"
              onClick={() => {
                setQ('')
              }}
            >
              <X size={16} />
            </IconButton>
          )}
        </form>
        <button
          className="button secondary filter-toggle"
          onClick={() => setDrawer(!drawer)}
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>
        <span className="results-count">{filtered.length} pieces</span>
        <Select
          label="Sort"
          value={sort}
          onChange={setSort}
          options={[
            'Recommended',
            'Recently listed',
            'Most popular',
            'Price: low to high',
            'Price: high to low',
          ]}
        />
      </div>
      <div className="market-layout">
        <aside className="desktop-filters">{!drawer && panel}</aside>
        <dialog
          ref={filterRef}
          className="mobile-filters"
          aria-label="Filter the marketplace"
          onCancel={() => setDrawer(false)}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawer(false)
          }}
        >
          {drawer && panel}
        </dialog>
        <div>
          {filtered.length ? (
            <div className="product-grid">
              {filtered.map((item) => (
                <ProductCard item={item} key={item.id} />
              ))}
            </div>
          ) : (
            <Empty
              title="No pieces just yet."
              description="Try a broader search or adjust your filters."
            >
              <button className="button secondary" onClick={reset}>
                Clear filters
              </button>
              <Link to="/brands">Can’t find your brand? Suggest it.</Link>
            </Empty>
          )}
          <DemoNote>
            All listings and review statuses are demonstration data. Images
            illustrate the style, not the exact item.
          </DemoNote>
        </div>
      </div>
    </div>
  )
}

const samples: Record<string, string> = {
  Tops: 'Chest 21 in · length 27 in',
  Outerwear: 'Chest 23 in · length 28 in · sleeve 25 in',
  Bottoms: 'Waist 32 in · rise 11 in · inseam 30 in',
  Footwear: 'Outsole width 4 in · heel height 1 in',
  Accessories: 'See the seller for exact dimensions',
}

function ProductGallery({ item }: { item: Listing }) {
  const [selected, setSelected] = useState(0)
  const [zoom, setZoom] = useState(false)
  const photos = [...new Set([item.image, ...(item.photos || [])])]
  const choices = photos.map((src, i) => ({
    src,
    title: i === 0 ? 'Overview' : 'Photo ' + (i + 1),
    scale: 1,
  }))
  if (choices.length === 1)
    choices.push({ src: item.image, title: 'Close-up', scale: 1.9 })
  const current = choices[selected] || choices[0]
  const nav = (
    <div className="gallery-thumbnails">
      {choices.map(({ src, title, scale }, i) => (
        <button
          key={title}
          aria-label={title}
          aria-pressed={selected === i}
          className={selected === i ? 'active' : ''}
          onClick={() => setSelected(i)}
        >
          <div>
            <img
              src={src}
              alt=""
              style={{ transform: 'scale(' + scale + ')' }}
            />
          </div>
          <span>{title}</span>
        </button>
      ))}
    </div>
  )
  return (
    <div className="product-gallery">
      <div className="detail-photo">
        <button
          className="photo-opener"
          aria-label="Expand product photo"
          onClick={() => setZoom(true)}
        >
          <img
            src={current.src}
            alt={item.name + ' · ' + current.title}
            style={{ transform: 'scale(' + current.scale + ')' }}
          />
          <ZoomIn size={20} />
          <span className="photo-note">
            {isMine(item) ? 'YOUR LISTING' : 'DEMO PHOTO'} ·{' '}
            {current.title.toUpperCase()}
          </span>
        </button>
      </div>
      {nav}
      {zoom && (
        <Modal title={item.name} onClose={() => setZoom(false)} wide>
          <div className="detail-photo">
            <img
              className="gallery-full"
              src={current.src}
              alt={item.name + ' · ' + current.title}
              style={{ transform: 'scale(' + current.scale + ')' }}
            />
          </div>
          {nav}
        </Modal>
      )}
    </div>
  )
}
export function ProductDetail() {
  const { id } = useParams()
  const { state, update, money, toast } = useStore()
  const item = state.listings.find((x) => x.id === id)
  const [save, setSave] = useState(false)
  const [offer, setOffer] = useState(false)
  const [amount, setAmount] = useState('')
  const lastViewed = useRef('')
  const navigate = useNavigate()
  const seller = sellers.find((s) => s.id === item?.seller)
  useEffect(() => {
    if (!id || id === lastViewed.current) return
    lastViewed.current = id
    update((s) => ({
      ...s,
      viewed: [...s.viewed.filter((x) => x !== id), id].slice(-30),
      listings: s.listings.map((x) =>
        x.id === id ? { ...x, views: x.views + 1 } : x,
      ),
    }))
  }, [id, update])
  if (!item)
    return (
      <Empty
        title="Piece not found."
        description="This piece may have moved on."
      >
        <Link to="/marketplace">Explore the marketplace</Link>
      </Empty>
    )
  const owned = isMine(item)
  const available = !owned && !item.sold
  const brandPath =
    brands.some((b) => b.name === item.brand) ||
    state.brandRequests.some(
      (b) => b.name === item.brand && b.status === 'Approved',
    )
      ? '/brand/' + encodeURIComponent(item.brand)
      : '/marketplace?q=' + encodeURIComponent(item.brand)
  const openOffer = state.offers.find(
    (o) =>
      o.item === item.id &&
      o.from === 'me' &&
      !o.saleCompleted &&
      (o.status === 'Accepted' ||
        (['Pending', 'Countered'].includes(o.status) &&
          new Date(o.expires) > new Date())),
  )
  const feedback = state.trades.find(
    (t) =>
      t.step === 6 &&
      t.review &&
      state.listings.find((x) => x.id === t.wanting)?.seller === item.seller,
  )?.review
  const transact = () => {
    if (state.age !== '18+') {
      toast(
        'Marketplace transactions are available to adults 18+. You can keep exploring and saving.',
      )
      return false
    }
    return true
  }
  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/marketplace">Marketplace</Link>
        <span>/</span>
        <Link to={brandPath}>{item.brand}</Link>
        <span>/</span>
        <span>{item.name}</span>
      </div>
      <div className="product-page">
        <ProductGallery item={item} key={item.id} />
        <div className="product-info">
          <div className="eyebrow">
            {item.sold ? 'SOLD' : owned ? 'YOUR LISTING' : 'DEMO LISTING'} ·{' '}
            {item.location}
          </div>
          <Link className="brand-link" to={brandPath}>
            {item.brand}
            <ArrowUpRight size={15} />
          </Link>
          <h1>{item.name}</h1>
          <div className="detail-price">
            {money(item.price)}
            <span>
              {item.condition} · Size {item.size}
            </span>
          </div>
          <div className="tag-row">
            <Badge>{item.verified} · demo</Badge>
            {tradeEligible(item) && (
              <span className="badge">
                <Repeat2 size={13} />
                Open to trade
              </span>
            )}
          </div>
          <p className="product-description">{item.description}</p>
          {item.trade && item.tradePreferences && (
            <p className="small">Trade wishlist · {item.tradePreferences}</p>
          )}
          {item.trade && !item.sold && !tradeEligible(item) && (
            <p className="small muted">
              {needsPhysicalReview(item)
                ? 'A simulated physical review'
                : 'A simulated photo review'}{' '}
              is required before trading this piece.
            </p>
          )}
          <div className="buy-actions">
            {owned && (
              <Link className="button" to="/seller">
                Seller studio
                <ArrowRight size={15} />
              </Link>
            )}
            {owned && !item.sold && (
              <Link
                className="button secondary"
                to={'/verification?item=' + item.id}
              >
                Review details
              </Link>
            )}
            {available && item.purchasesEnabled !== false && (
              <button
                className="button"
                onClick={() => {
                  if (transact()) navigate(`/checkout?item=${item.id}`)
                }}
              >
                Buy now
                <ArrowRight size={16} />
              </button>
            )}
            {available && openOffer && (
              <Link className="button secondary" to="/offers">
                View your offer
                <ArrowRight size={14} />
              </Link>
            )}
            {available && !openOffer && item.offersEnabled !== false && (
              <button
                className="button secondary"
                onClick={() => {
                  if (transact()) setOffer(true)
                }}
              >
                Make an offer
              </button>
            )}
            {available && item.trade && (
              <button
                className="button secondary"
                disabled={!tradeEligible(item)}
                onClick={() => {
                  if (transact()) navigate(`/trades?want=${item.id}`)
                }}
              >
                <Repeat2 size={16} />
                Request a trade
              </button>
            )}
            <button className="button secondary" onClick={() => setSave(true)}>
              <Bookmark size={16} />
              Save piece
            </button>
          </div>
          <div className="shipping-note">
            <Truck size={18} />
            <div>
              <strong>Domestic shipping · sample {money(8)}</strong>
              <small>Ships in 2–3 days in the simulated journey.</small>
            </div>
          </div>
          {seller && !owned && (
            <>
              <Link className="seller-mini" to={`/profile/${seller.id}`}>
                <img src={seller.image} alt={seller.name} />
                <span>
                  <strong>
                    @{seller.handle}
                    <ShieldCheck size={14} />
                  </strong>
                  <small>
                    <Star size={12} fill="currentColor" />
                    {seller.rating.toFixed(1)} · {seller.sales} demo sales ·{' '}
                    {seller.location}
                  </small>
                </span>
                <ArrowUpRight size={17} />
              </Link>
              <button
                className="text-button"
                onClick={() => {
                  if (state.age !== '18+') {
                    toast(
                      'Adult demo seller accounts can only receive messages from adults.',
                    )
                    return
                  }
                  update((s) => ({
                    ...s,
                    conversations: s.conversations.some(
                      (c) => c.seller === seller.id,
                    )
                      ? s.conversations.map((c) =>
                          c.seller === seller.id ? { ...c, item: item.id } : c,
                        )
                      : [
                          {
                            id: uid('chat'),
                            seller: seller.id,
                            item: item.id,
                            blocked: false,
                            messages: [],
                          },
                          ...s.conversations,
                        ],
                  }))
                  navigate('/messages?seller=' + seller.id)
                }}
              >
                <MessageCircle size={16} />
                Message seller
              </button>
              <details>
                <summary>
                  Seller reviews
                  <ChevronDown size={15} />
                </summary>
                <div className="seller-review">
                  <small>
                    {feedback
                      ? 'YOUR COMPLETED EXCHANGE'
                      : 'SAMPLE COMPLETED TRANSACTION'}{' '}
                    · {feedback?.rating || 5} / 5
                  </small>
                  <p className="review-copy">
                    {feedback
                      ? feedback.comment || 'Rated after delivery.'
                      : '“Exactly as described. Thoughtfully packed and easy communication.”'}
                  </p>
                  <Link to={'/profile/' + seller.id}>
                    See @{seller.handle}’s profile
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </details>
            </>
          )}
          <details open>
            <summary>
              Details & measurements
              <ChevronDown size={15} />
            </summary>
            <p>
              {item.measurements ||
                'Sample measurements · ' +
                  samples[item.category] +
                  '. Size ' +
                  item.size +
                  '.'}
            </p>
          </details>
          <details>
            <summary>
              Condition report
              <ChevronDown size={15} />
            </summary>
            <p>
              {item.condition}.{' '}
              {owned
                ? item.description
                : 'Illustrative condition notes only. Ask the seller about repairs, wear and fit before making an offer.'}
            </p>
          </details>
          <details>
            <summary>
              What does verification mean?
              <ChevronDown size={15} />
            </summary>
            <p>
              Seller identity, ownership, photo review, condition review, and
              professional physical authentication are separate checks. “Photo
              reviewed” never guarantees authenticity. All checks in this
              preview are simulated.
            </p>
            <Link to="/verification">
              Explore the review process
              <ArrowRight size={14} />
            </Link>
          </details>
          <DemoNote />
        </div>
      </div>
      <div className="section-heading">
        <h2>A few pieces to go with it.</h2>
        <Link to={`/stylist?piece=${item.id}`}>
          Build a fit
          <ArrowRight size={15} />
        </Link>
      </div>
      <div className="product-grid five">
        {state.listings
          .filter((x) => x.id !== id && !x.sold)
          .sort(
            (a, b) =>
              Number(b.aesthetic === item.aesthetic) -
                Number(a.aesthetic === item.aesthetic) ||
              Number(b.category === item.category) -
                Number(a.category === item.category),
          )
          .slice(0, 5)
          .map((x, i) => (
            <ProductCard key={`${x.id}-${i}`} item={x} />
          ))}
      </div>
      {save && <SaveDialog item={item.id} onClose={() => setSave(false)} />}
      {offer && (
        <Modal title="Make it yours." onClose={() => setOffer(false)}>
          <p className="muted">
            Send a simulated offer for {item.name}. Asking price:{' '}
            {money(item.price)}.
          </p>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (
                !transact() ||
                !available ||
                item.offersEnabled === false ||
                openOffer
              )
                return
              const n = Number(amount)
              if (n <= 0 || n > item.price) {
                toast(
                  'Enter an offer greater than zero and no more than the asking price.',
                )
                return
              }
              const message =
                'You offered ' + money(n) + ' for ' + item.name + '.'
              update((s) => ({
                ...s,
                ...activity(s, item, item.seller, message, true),
                offers: [
                  {
                    id: uid('offer'),
                    item: item.id,
                    amount: n,
                    status: 'Pending',
                    from: 'me',
                    turn: 'other',
                    expires: new Date(Date.now() + 172800000).toISOString(),
                    history: [`You offered $${n}`],
                  },
                  ...s.offers,
                ],
              }))
              setOffer(false)
              toast('Demo offer sent. Track it in Offers.')
              navigate('/offers')
            }}
          >
            <label>
              Your offer (USD)
              <input
                type="number"
                required
                min="1"
                max={item.price}
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={String(Math.round(item.price * 0.85))}
              />
            </label>
            <p className="small muted">
              Expires in 48 hours. No payment is collected or reserved.
            </p>
            <button className="button">
              Send offer
              <ArrowRight size={16} />
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}

export function Sell() {
  const { state, update, toast, money } = useStore()
  const navigate = useNavigate()
  const [photo, setPhoto] = useState('')
  const [extras, setExtras] = useState<string[]>([])
  const [reading, setReading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    brand: '',
    category: 'Tops',
    size: 'M',
    price: '',
    condition: 'Very good',
    color: 'Black',
    aesthetic: 'Workwear',
    description: '',
    measurements: '',
    tradePreferences: '',
  })
  const [purchase, setPurchase] = useState(true)
  const [offer, setOffer] = useState(true)
  const [trade, setTrade] = useState(false)
  const set = (key: string, value: string) => setForm({ ...form, [key]: value })
  const labelText = (form.name + ' ' + form.brand).toLowerCase()
  const closest = state.listings.find(
    (x) =>
      !isMine(x) &&
      !x.sold &&
      x.brand.toLowerCase() === form.brand.trim().toLowerCase(),
  )
  const inferred = /jacket|coat|parka|windbreaker|hoodie/.test(labelText)
    ? 'Outerwear'
    : /boot|shoe|sneaker|loafer|trainer/.test(labelText)
      ? 'Footwear'
      : /jean|trouser|pant|skirt|shorts/.test(labelText)
        ? 'Bottoms'
        : /cap|hat|belt|bag|tote/.test(labelText)
          ? 'Accessories'
          : /shirt|tee|knit|sweater|top/.test(labelText)
            ? 'Tops'
            : closest?.category
  const suggestedStyle =
    closest?.aesthetic ||
    (/canvas|work|carpenter/.test(labelText)
      ? 'Workwear'
      : /vintage|denim/.test(labelText)
        ? 'Vintage Americana'
        : /hiking|trail|shell/.test(labelText)
          ? 'Gorpcore'
          : '')
  const similar = state.listings
    .filter(
      (x) =>
        !x.sold &&
        !isMine(x) &&
        x.category === form.category &&
        x.condition === form.condition,
    )
    .map((x) => x.price)
  const keywords = [
    form.brand,
    form.color,
    form.name,
    form.aesthetic,
    form.category,
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <div className="page narrow">
      <PageHeading
        eyebrow="SELL · LOCAL PREVIEW"
        title="Pass a good piece on."
        description="A thoughtful listing helps it find the right person."
      />
      <form
        className="sell-layout"
        onSubmit={(e) => {
          e.preventDefault()
          if (state.age !== '18+') {
            toast('Selling is restricted to adults 18+.')
            return
          }
          if (!photo) {
            toast('Add a product photo before publishing.')
            return
          }
          if (!purchase && !offer && !trade) {
            toast('Choose at least one way to sell or trade this item.')
            return
          }
          if (
            ![
              form.name,
              form.brand,
              form.size,
              form.description,
              form.measurements,
            ].every((v) => v.trim())
          ) {
            toast('Complete the listing details before publishing.')
            return
          }
          const id = uid('item')
          const next: Listing = {
            ...form,
            id,
            price: Number(form.price),
            name: form.name.trim(),
            brand: form.brand.trim(),
            image: photo,
            photos: extras,
            seller: 'me',
            verified: 'Pending review',
            trade,
            purchasesEnabled: purchase,
            offersEnabled: offer,
            owned: true,
            location: state.region,
            views: 0,
          }
          const amount = Math.max(1, Math.round(next.price * 0.85))
          const incoming =
            'Noah offered ' + money(amount) + ' for ' + next.name + '.'
          const published =
            'Your listing “' + next.name + '” was added to the demo.'
          update((s) => ({
            ...s,
            ...(offer ? activity(s, next, 'noah', incoming, false) : {}),
            listings: [next, ...s.listings],
            offers: offer
              ? [
                  {
                    id: uid('offer'),
                    item: id,
                    amount,
                    turn: 'me',
                    status: 'Pending',
                    from: 'noah',
                    expires: new Date(Date.now() + 172800000).toISOString(),
                    history: [incoming],
                  },
                  ...s.offers,
                ]
              : s.offers,
            notifications: [
              ...s.notifications,
              published,
              ...(offer ? [incoming] : []),
            ],
          }))
          toast('Listing published locally. Submit it for a simulated review.')
          navigate('/seller')
        }}
      >
        <div className="listing-media">
          <Upload
            label="Add your main product photo"
            value={photo}
            onImage={setPhoto}
          />
          <div className="additional-photos">
            {extras.map((src, i) => (
              <button
                type="button"
                key={i}
                aria-label={'Remove extra photo ' + (i + 1)}
                onClick={() => setExtras(extras.filter((_, j) => j !== i))}
              >
                <img src={src} alt={'Gallery photo ' + (i + 1)} />
                <X size={16} />
              </button>
            ))}
            {extras.length < 4 && (
              <label className="button secondary">
                <Plus size={16} />
                {reading ? 'Loading…' : 'Add detail photos'}
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={reading}
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || [])
                    e.target.value = ''
                    if (files.length + extras.length > 4) {
                      toast('Add up to four detail photos.')
                      return
                    }
                    setReading(true)
                    try {
                      const urls = await Promise.all(files.map(readImage))
                      setExtras((previous) => [
                        ...new Set([...previous, ...urls]),
                      ])
                    } catch (err) {
                      toast((err as Error).message)
                    } finally {
                      setReading(false)
                    }
                  }}
                />
              </label>
            )}
          </div>
          <div className="info-panel">
            <h3>Listing assistant · demo</h3>
            <p>
              Use your own clear, natural-light photos. Show the front, back,
              labels, and any signs of wear.
            </p>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                set(
                  'description',
                  `A pre-loved ${form.brand || 'everyday'} ${form.name || form.category.toLowerCase()} in ${form.condition.toLowerCase()} condition. ${form.measurements ? `Measurements: ${form.measurements}. ` : ''}Please review all photos and ask about fit before making an offer.`,
                )
                toast(
                  'Simulated listing suggestion added. Check it for accuracy.',
                )
              }}
            >
              <Sparkles size={15} />
              Suggest a description
            </button>
            {(inferred || suggestedStyle) && (
              <p>
                <button
                  type="button"
                  className="text-button"
                  onClick={() =>
                    setForm({
                      ...form,
                      category: inferred || form.category,
                      aesthetic: suggestedStyle || form.aesthetic,
                    })
                  }
                >
                  Use {[inferred, suggestedStyle].filter(Boolean).join(' · ')}
                  <ArrowRight size={14} />
                </button>
              </p>
            )}
            {form.name && (
              <p>
                <b>Suggested search terms</b>
                <br />
                {keywords}
              </p>
            )}
            {similar.length > 1 && (
              <p>
                <b>Compare sample asking prices</b>
                <br />
                {similar.length} {form.category.toLowerCase()} in{' '}
                {form.condition.toLowerCase()} condition range from{' '}
                {money(Math.min(...similar))} to {money(Math.max(...similar))}{' '}
                in this demo. Actual sale prices can differ.
              </p>
            )}
            <small>
              Suggestions use the information you enter. Check each detail
              before publishing.
            </small>
          </div>
        </div>
        <div className="form-stack">
          <label>
            Piece name
            <input
              required
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              placeholder="e.g. Faded canvas work jacket"
            />
          </label>
          <label>
            Brand
            <input
              aria-label="Brand"
              required
              list="brands"
              value={form.brand}
              onChange={(e) => set('brand', e.target.value)}
              placeholder="Brand or Vintage / Unbranded"
            />
            <datalist id="brands">
              {brands.map((b) => (
                <option key={b.name}>{b.name}</option>
              ))}
            </datalist>
          </label>
          <div className="form-grid">
            <Select
              label="Category"
              value={form.category}
              onChange={(v) => set('category', v)}
              options={[
                'Tops',
                'Outerwear',
                'Bottoms',
                'Footwear',
                'Accessories',
              ]}
            />
            <label>
              Size
              <input
                required
                value={form.size}
                onChange={(e) => set('size', e.target.value)}
              />
            </label>
            <Select
              label="Condition"
              value={form.condition}
              onChange={(v) => set('condition', v)}
              options={['Like new', 'Very good', 'Good', 'Fair']}
            />
            <Select
              label="Color"
              value={form.color}
              onChange={(v) => set('color', v)}
              options={['Black', 'Indigo', 'Cream', 'Brown', 'Olive', 'Other']}
            />
          </div>
          <Select
            label="Aesthetic"
            value={form.aesthetic}
            onChange={(v) => set('aesthetic', v)}
            options={aesthetics}
          />
          <label>
            Measurements
            <input
              required
              value={form.measurements}
              onChange={(e) => set('measurements', e.target.value)}
              placeholder="Chest, length, waist, inseam (include units)"
            />
          </label>
          <label>
            Condition & description
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              placeholder="The details that matter, including any flaws."
            />
          </label>
          <label>
            Price (USD)
            <input
              type="number"
              required
              min="1"
              max="10000"
              value={form.price}
              onChange={(e) => set('price', e.target.value)}
              placeholder="0"
            />
          </label>
          <div className="toggle-group">
            <label className="check-label">
              <input
                type="checkbox"
                checked={purchase}
                onChange={(e) => setPurchase(e.target.checked)}
              />
              Allow purchases
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={offer}
                onChange={(e) => setOffer(e.target.checked)}
              />
              Open to offers
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={trade}
                onChange={(e) => setTrade(e.target.checked)}
              />
              Open to trades after review
            </label>
          </div>
          {trade && (
            <label>
              What would you trade for?
              <input
                value={form.tradePreferences}
                onChange={(e) => set('tradePreferences', e.target.value)}
                placeholder="Brands, sizes, or pieces you’re looking for"
              />
            </label>
          )}
          <div className="fee-breakdown">
            <span>Proposed platform commission</span>
            <strong>6% of a completed sale</strong>
            <span>Illustrative processing</span>
            <strong>2.9% + $0.30</strong>
            <span>Estimated proceeds, excluding shipping</span>
            <strong>${sellerProceeds(Number(form.price)).toFixed(2)}</strong>
          </div>
          <button disabled={reading} className="button">
            Publish demo listing
            <ArrowRight size={16} />
          </button>
          <DemoNote>
            The listing stays in your browser.{' '}
            {offer && 'A sample offer will arrive in your inbox.'}
          </DemoNote>
        </div>
      </form>
    </div>
  )
}

export function SellerDashboard() {
  const { state, money } = useStore()
  const [tab, setTab] = useState('Active')
  const mine = state.listings.filter(isMine)
  const active = mine.filter((x) => !x.sold)
  const sold = mine.filter((x) => x.sold)
  const offers = state.offers.filter(
    (o) => mine.some((x) => x.id === o.item) && o.from !== 'me',
  )
  const transactions = state.trades.filter((t) => t.step === 6 && t.otherReview)
  const selected = tab === 'Active' ? active : sold
  const latest = new Map(state.verificationRequests.map((r) => [r.item, r]))
  const saleTotal = sold.reduce(
    (total, x) =>
      total +
      sellerProceeds(
        offers.find((o) => o.item === x.id && o.saleCompleted)?.amount ||
          x.price,
      ),
    0,
  )
  return (
    <div className="page">
      <PageHeading
        eyebrow="MARKETPLACE · DEMO ACCOUNT"
        title="Seller studio."
        description="Manage listings, respond to offers and track completed sales."
      >
        <Link className="button" to="/sell">
          <Plus size={16} />
          New listing
        </Link>
      </PageHeading>
      <div className="stat-grid">
        {[
          ['Active listings', active.length],
          ['Listing views', mine.reduce((n, x) => n + x.views, 0)],
          [
            'Incoming offers',
            offers.filter(
              (o) =>
                ['Pending', 'Countered'].includes(o.status) &&
                o.turn !== 'other' &&
                new Date(o.expires) > new Date(),
            ).length,
          ],
          ['Estimated earnings', money(saleTotal)],
        ].map(([l, v]) => (
          <div key={l} className="stat">
            <span>{l}</span>
            <strong>{v}</strong>
            <small>Demonstration data</small>
          </div>
        ))}
      </div>
      <div className="tab-links">
        <Link to="/seller" className="active">
          Listings
        </Link>
        <Link to="/offers">Offers</Link>
        <Link to="/trades">Trades</Link>
        <Link to="/verification">Verification</Link>
        <Link to="/pricing">
          Seller Pro
          <ArrowUpRight size={13} />
        </Link>
      </div>
      <div className="trading-tabs">
        {['Active', 'Sold', 'Reviews'].map((label) => (
          <button
            key={label}
            aria-pressed={tab === label}
            onClick={() => setTab(label)}
          >
            {label} ·{' '}
            {label === 'Active'
              ? active.length
              : label === 'Sold'
                ? sold.length
                : transactions.length}
          </button>
        ))}
      </div>
      {tab === 'Reviews' ? (
        transactions.length ? (
          transactions.map((t) => (
            <article className="review-card" key={t.id}>
              <strong>{t.otherReview!.rating} / 5 · Completed exchange</strong>
              <p>{t.otherReview!.comment}</p>
              <small>
                Shipping {t.otherReview!.shipping}/5 · Communication{' '}
                {t.otherReview!.communication}/5 · Condition{' '}
                {t.otherReview!.condition}/5
              </small>
            </article>
          ))
        ) : (
          <Empty
            title="No transaction reviews yet."
            description="A trading partner can leave a review after both deliveries are complete."
          >
            <Link className="button secondary" to="/trades">
              View trades
            </Link>
          </Empty>
        )
      ) : selected.length ? (
        <div className="seller-list">
          {selected.map((x) => (
            <div className="listing-row" key={x.id}>
              <img src={x.image} alt={x.name} />
              <div>
                <strong>{x.name}</strong>
                <small>
                  {x.brand} · {money(x.price)}
                </small>
                <span className="status">
                  {x.sold
                    ? 'Sold'
                    : latest.get(x.id)?.status === 'More evidence requested'
                      ? 'More evidence requested'
                      : x.verified}{' '}
                  · simulated
                </span>
              </div>
              <div className="seller-ministat">
                <span>{x.views} views</span>
                <span>{state.saved.includes(x.id) ? 1 : 0} saves</span>
                {offers.some((o) => o.item === x.id) && (
                  <Link to="/offers">
                    {offers.filter((o) => o.item === x.id).length} offer(s)
                  </Link>
                )}
                {x.trade && (
                  <Link to="/trades">
                    {
                      state.trades.filter((t) =>
                        [t.giving, ...t.extraItems].includes(x.id),
                      ).length
                    }{' '}
                    trade(s)
                  </Link>
                )}
              </div>
              {!x.sold &&
                (latest.get(x.id)?.status === 'Pending review' ? (
                  <Link
                    to="/admin?section=verification"
                    className="button secondary"
                  >
                    Open review queue
                  </Link>
                ) : x.verified === 'Pending review' ? (
                  <Link
                    className="button secondary"
                    to={'/verification?item=' + x.id}
                  >
                    Submit for review
                  </Link>
                ) : (
                  <Badge>
                    {tradeEligible(x) ? 'Trade eligible' : 'Review complete'}
                  </Badge>
                ))}
              <Link aria-label={'Preview ' + x.name} to={`/item/${x.id}`}>
                <Eye size={18} />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title={
            tab === 'Sold'
              ? 'No completed sales yet.'
              : 'Your first piece starts here.'
          }
          description={
            tab === 'Sold'
              ? 'Accepted offers appear here after a simulated buyer checkout.'
              : 'Create a listing, submit it for review, and respond to a sample offer.'
          }
        >
          {tab === 'Sold' ? (
            <Link className="button" to="/offers">
              View offers
            </Link>
          ) : (
            <Link className="button" to="/sell">
              Add a listing
              <Plus size={15} />
            </Link>
          )}
        </Empty>
      )}
      <DemoNote>
        Earnings are calculated on completed sales after 6% commission and
        estimated processing of 2.9% plus $0.30 per transaction. Shipping is
        excluded. All figures are simulated.
      </DemoNote>
    </div>
  )
}

export function Offers() {
  const { state, update, money, toast } = useStore()
  const [counter, setCounter] = useState<Offer | null>(null)
  const [amount, setAmount] = useState('')
  const [clock, setClock] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])
  const [tab, setTab] = useState('All')
  const listings = new Map(state.listings.map((x) => [x.id, x]))
  const change = (
    offer: Offer,
    status: string,
    number?: number,
    other = false,
  ) => {
    if (state.age !== '18+') {
      toast('Offer negotiations are restricted to adults 18+.')
      return
    }
    const item = listings.get(offer.item)
    if (
      !item ||
      item.sold ||
      offer.saleCompleted ||
      !['Pending', 'Countered'].includes(offer.status)
    ) {
      toast('This offer is closed.')
      return
    }
    if (new Date(offer.expires).getTime() <= Date.now()) {
      setClock(Date.now())
      toast('This offer has expired.')
      return
    }
    if (
      number !== undefined &&
      (!Number.isFinite(number) ||
        number <= 0 ||
        number > item.price ||
        number === offer.amount)
    ) {
      toast('Enter a new amount above zero and up to the asking price.')
      return
    }
    const nextAmount = number ?? offer.amount
    const counterparty = offer.from === 'me' ? item.seller : offer.from
    const title = other
      ? '@' + (sellers.find((x) => x.id === counterparty)?.handle || 'member')
      : 'You'
    const message =
      title +
      ' ' +
      status.toLowerCase() +
      ' ' +
      money(nextAmount) +
      ' for ' +
      item.name +
      '.'
    const at = new Date()
    update((s) => ({
      ...s,
      ...activity(s, item, counterparty, message, !other),
      offers: s.offers.map((o) =>
        o.id !== offer.id
          ? o
          : {
              ...o,
              status,
              amount: nextAmount,
              turn: other ? 'me' : 'other',
              expires:
                status === 'Countered'
                  ? new Date(at.getTime() + 172800000).toISOString()
                  : o.expires,
              history: [...o.history, at.toLocaleString() + ' · ' + message],
            },
      ),
    }))
    setCounter(null)
    toast(message)
  }
  const visible = state.offers.filter(
    (o) => tab === 'All' || (tab === 'Buying') === (o.from === 'me'),
  )
  return (
    <div className="page narrow">
      <PageHeading
        eyebrow="MARKETPLACE · DEMO NEGOTIATIONS"
        title="Offers & negotiations."
      />
      <div className="tab-links">
        <Link to="/seller">Seller studio</Link>
        <Link className="active" to="/offers">
          Offers
        </Link>
        <Link to="/trades">Trades</Link>
      </div>
      <div className="trading-tabs">
        {['All', 'Buying', 'Selling'].map((t) => (
          <button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {!visible.length && (
        <Empty
          title="No offers here yet."
          description="Make an offer on a listing or publish a piece to receive a sample offer."
        >
          <Link to="/marketplace" className="button secondary">
            Browse the marketplace
          </Link>
        </Empty>
      )}
      <div className="offer-list">
        {visible.map((o) => {
          const item = listings.get(o.item)
          if (!item) return null
          const open = ['Pending', 'Countered'].includes(o.status)
          const expired = open && new Date(o.expires).getTime() <= clock
          const waiting = o.turn ? o.turn === 'other' : o.from === 'me'
          const buyerView = o.from === 'me'
          const otherId = buyerView ? item.seller : o.from
          const partner = sellers.find((x) => x.id === otherId)
          const actor = buyerView ? 'seller' : 'buyer'
          const status = o.saleCompleted
            ? 'Completed'
            : item.sold
              ? 'Closed'
              : expired
                ? 'Expired'
                : o.status
          return (
            <article className="offer-card" key={o.id}>
              <div className="listing-row">
                <img src={item?.image} alt={item?.name} />
                <div>
                  <Link to={`/item/${o.item}`}>
                    <strong>{item?.name}</strong>
                  </Link>
                  <small>
                    {buyerView ? 'Buying from' : 'Selling to'} @
                    {partner?.handle || 'member'} · Asked {money(item.price)}
                  </small>
                </div>
                <div className="offer-amount">
                  <strong>{money(o.amount)}</strong>
                  <span
                    className={`status ${o.status === 'Accepted' ? 'green' : ''}`}
                  >
                    {status}
                  </span>
                </div>
              </div>
              {open && !item.sold && (
                <p className="offer-event muted">
                  <Clock size={13} />
                  {expired ? 'Expired' : 'Expires'}{' '}
                  {new Date(o.expires).toLocaleString()}
                  {!expired && (
                    <span>
                      {waiting
                        ? 'Awaiting ' + actor + ' response'
                        : 'Your turn to respond'}
                    </span>
                  )}
                </p>
              )}
              <div className="button-row">
                {open && !expired && !item.sold && !o.saleCompleted && (
                  <>
                    {waiting ? (
                      <button
                        className="button"
                        onClick={() => change(o, 'Accepted', undefined, true)}
                      >
                        Simulate {actor} accepting
                      </button>
                    ) : (
                      <button
                        className="button"
                        onClick={() => change(o, 'Accepted')}
                      >
                        Accept
                      </button>
                    )}
                    <button
                      className="button secondary"
                      onClick={() =>
                        change(o, waiting ? 'Cancelled' : 'Declined')
                      }
                    >
                      {waiting ? 'Cancel offer' : 'Decline'}
                    </button>
                    <button
                      className="text-button"
                      onClick={() => {
                        if (state.age !== '18+') {
                          toast(
                            'Offer negotiations are restricted to adults 18+.',
                          )
                          return
                        }
                        setCounter(o)
                        const delta = buyerView === waiting ? 1 : -1
                        setAmount(
                          String(
                            Math.max(
                              1,
                              Math.min(
                                item.price,
                                o.amount +
                                  delta *
                                    Math.max(
                                      1,
                                      Math.round(
                                        Math.abs(item.price - o.amount) / 2,
                                      ),
                                    ),
                              ),
                            ),
                          ),
                        )
                      }}
                    >
                      {waiting
                        ? 'Simulate ' + actor + ' counter'
                        : 'Counteroffer'}
                      <Repeat2 size={14} />
                    </button>
                  </>
                )}
                {status === 'Accepted' && (
                  <Link
                    to={'/checkout?item=' + o.item + '&offer=' + o.id}
                    className="button secondary"
                  >
                    {buyerView
                      ? 'Review demo checkout'
                      : 'Simulate buyer checkout'}
                    <ArrowRight size={15} />
                  </Link>
                )}
                {partner && (
                  <Link
                    className="text-button"
                    to={'/messages?seller=' + otherId}
                  >
                    <MessageCircle size={14} />
                    Conversation
                  </Link>
                )}
              </div>
              <details>
                <summary>
                  Offer history
                  <ChevronDown size={14} />
                </summary>
                {o.history.map((h, i) => (
                  <p key={i} className="small">
                    {h}
                  </p>
                ))}
              </details>
            </article>
          )
        })}
      </div>
      {counter && (
        <Modal title="Counteroffer" onClose={() => setCounter(null)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              change(
                counter,
                'Countered',
                Number(amount),
                counter.turn ? counter.turn === 'other' : counter.from === 'me',
              )
            }}
          >
            <label>
              Counteroffer (USD)
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                max={listings.get(counter.item)?.price}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <p className="muted small">
              Current offer · {money(counter.amount)}. Asking price ·{' '}
              {money(listings.get(counter.item)?.price || 0)}. Each counteroffer
              starts a new 48-hour window.
            </p>
            <button className="button">Send counteroffer</button>
          </form>
        </Modal>
      )}
    </div>
  )
}

export function Verification() {
  const { state, update, toast } = useStore()
  const [params] = useSearchParams()
  const submissions = state.listings.filter((x) => isMine(x) && !x.sold)
  const [item, setItem] = useState(
    submissions.find((x) => x.id === params.get('item'))?.id ||
      submissions[0]?.id ||
      '',
  )
  const [photos, setPhotos] = useState<Record<string, string>>({})
  const [condition, setCondition] = useState('')
  const [serial, setSerial] = useState('')
  const [document, setDocument] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const product = state.listings.find((x) => x.id === item)
  const high = !!product && needsPhysicalReview(product)
  return (
    <div className="page narrow">
      <PageHeading
        eyebrow="TRUST IS IN THE DETAILS."
        title="A closer look."
        description="Different checks answer different questions. No AI can guarantee authenticity."
      />
      <div className="verification-types">
        {[
          [
            'Seller identity',
            'Who is selling? Separate from garment authenticity.',
          ],
          ['Ownership', 'Does the seller appear to possess the piece?'],
          ['Listing photos', 'Are images complete and internally consistent?'],
          ['Condition', 'Do described flaws match the submitted photos?'],
          [
            'Physical authentication',
            'Professional hands-on inspection, where required.',
          ],
          [
            'Trade eligibility',
            'Have all applicable risk-based checks been met?',
          ],
        ].map(([title, description]) => (
          <div key={title}>
            <ShieldCheck size={18} />
            <strong>{title}</strong>
            <p>{description}</p>
            <span className="status">Simulation only</span>
          </div>
        ))}
      </div>
      {!submissions.length ? (
        <Empty
          title="List a piece to start a review."
          description="Submit your own listing photos, labels and condition details for a simulated review."
        >
          <Link className="button" to="/sell">
            Create listing
          </Link>
        </Empty>
      ) : submitted ? (
        <div className="success-panel">
          <Check size={30} />
          <h2>Ready for a closer look.</h2>
          <p>
            Your simulated submission is in the review queue.{' '}
            {high
              ? 'The brand or price requires a simulated professional inspection.'
              : 'This lower-risk example is eligible for a simplified photo review.'}
          </p>
          <Link to="/admin?section=verification" className="button">
            Open demo review queue
            <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (state.age !== '18+') {
              toast('Selling is restricted to adults 18+.')
              return
            }
            if (!submissions.some((x) => x.id === item)) {
              toast('Choose one of your active listings.')
              return
            }
            if (Object.keys(photos).length < 4) {
              toast('Add the four required product photos.')
              return
            }
            if (!condition.trim()) {
              toast('Describe the condition of your listing.')
              return
            }
            update((s) => ({
              ...s,
              verificationRequests: [
                ...s.verificationRequests,
                {
                  id: uid('verification'),
                  item,
                  photos,
                  serial,
                  documentation: document,
                  condition,
                  status: 'Pending review',
                },
              ],
              listings: s.listings.map((x) =>
                x.id === item ? { ...x, verified: 'Pending review' } : x,
              ),
              notifications: [
                ...s.notifications,
                `Review submitted for ${product?.name}.`,
              ],
            }))
            setSubmitted(true)
          }}
        >
          <label>
            Piece to review
            <select
              aria-label="Piece to review"
              value={item}
              onChange={(e) => {
                setItem(e.target.value)
                setPhotos({})
                setSerial('')
                setDocument('')
                setCondition('')
              }}
            >
              {submissions.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <div className="info-panel">
            <strong>
              {high ? 'Stronger review required' : 'Simplified review example'}
            </strong>
            <p>
              {high
                ? 'The value or brand triggers a professional inspection. Lowering the price cannot bypass a brand requirement.'
                : 'Photo and condition review are separate from professional authentication.'}
            </p>
          </div>
          <div className="upload-grid">
            {['Front', 'Back', 'Tags & labels', 'Stitching'].map((key) => (
              <Upload
                key={key}
                label={`${key} · required`}
                value={photos[key]}
                onImage={(v) =>
                  setPhotos((previous) => ({ ...previous, [key]: v }))
                }
              />
            ))}
          </div>
          <label>
            Serial or style number (if present)
            <input
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
              placeholder="Do not include personal information"
            />
          </label>
          <label>
            Purchase documentation (optional)
            <input
              value={document}
              onChange={(e) => setDocument(e.target.value)}
              placeholder="Describe available documentation; redact personal details"
            />
          </label>
          <label>
            Condition details
            <textarea
              required
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              placeholder="Describe wear, repairs, damage, or other details"
            />
          </label>
          <button className="button">
            Submit simulated review
            <ShieldCheck size={16} />
          </button>
          <DemoNote>
            Photos and notes are saved in this browser for the demo review
            queue. No authentication provider is contacted.
          </DemoNote>
        </form>
      )}
    </div>
  )
}
