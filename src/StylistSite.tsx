import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowLeft, ArrowRight, Check, ChevronDown, Flag, Heart, SlidersHorizontal, X,
} from 'lucide-react'
import {
  blankProfile, budgets, estimate, occasions, piecesFor, recommend, styles, tipFor,
  type Profile,
} from './styling'
import { offersFor } from './prices'
import { listings, posts, type Listing, type Post } from './data'

const key = 'form-stylist-v1'
const storageModeKey = 'form-storage-mode'
type StorageMode = 'session' | 'device' | 'cloud'

function storageForMode(): Storage {
  const mode =
    window.localStorage.getItem(storageModeKey) ||
    window.sessionStorage.getItem(storageModeKey)
  return (mode as StorageMode) === 'session'
    ? window.sessionStorage
    : window.localStorage
}

type Preferences = {
  profile: Profile | null
  owned: string[]
  liked: string[]
  saved: string[]
  plus: boolean
  prioritize: boolean
}

function restore(): Preferences {
  const empty = { profile: null, owned: [], liked: [], saved: [], plus: false, prioritize: false }
  try {
    const stored = JSON.parse(storageForMode().getItem(key) ?? 'null')
    const ids = (value: unknown): value is string[] =>
      Array.isArray(value) && value.every(id => typeof id === 'string')
    if (!ids(stored?.profile?.styles) || !ids(stored.saved) || !ids(stored.owned)) return empty
    const { profile, saved, owned, plus, prioritize } = stored
    if (!occasions.includes(profile.occasion) || !budgets.includes(profile.budget)) return empty
    return {
      profile,
      saved,
      owned,
      liked: Array.isArray(stored.liked) ? stored.liked : [],
      plus: plus === true,
      prioritize: prioritize === true,
    }
  } catch { /* Private browsing can disable storage. */ }
  return empty
}

function toggle(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter(entry => entry !== id) : [...ids, id]
}

const budgetLabel = (limit: number) => limit ? 'Up to $' + limit : 'No limit'
const questions = [
  <>What feels <em>like you?</em></>,
  <>What are you <em>dressing for?</em></>,
  <>What’s your <em>budget?</em></>,
]
const descriptions = [
  'Pick what you’d wear.',
  'Choose one for now.',
  'Set a budget for this look.',
]

function Survey({ profile, finish }: { profile: Profile | null; finish: (value: Profile) => void }) {
  const [draft, setDraft] = useState(profile ?? blankProfile)
  const [step, setStep] = useState(0)
  const selected = styles.filter(style => draft.styles.includes(style.name))
  const image = (selected[step - 1] ?? selected[0] ?? styles[0]).look.image
  const choices = step === 1 ? occasions : budgets

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    if (step) document.querySelector('h1')?.focus()
  }, [step])

  return (
    <div className="survey">
      <header className="masthead survey-top">
        <span className="wordmark">FORM</span>
        <div className="progress" aria-label={'Step ' + (step + 1) + ' of 3'}>
          {questions.map((_, i) => <i className={i <= step ? 'filled' : ''} key={i} />)}
          <span>0{step + 1} / 03</span>
        </div>
        <button type="button" className="inline" onClick={() => finish(draft)}>Skip</button>
      </header>
      <main className="quiz" key={step}>
        <div className="prompt">
          <p className="caption">Style check-in</p>
          <h1 tabIndex={-1}>{questions[step]}</h1>
          <p className="intro">{descriptions[step]}</p>
        </div>
        {step === 0 ? (
          <div className="moods">
            {styles.map(({ name, look }) => (
              <button key={name} aria-pressed={draft.styles.includes(name)}
                onClick={() => setDraft({ ...draft, styles: toggle(draft.styles, name) })}>
                <img src={look.image} alt="" />
                <span>{name}</span>
                <i className="mark"><Check /></i>
              </button>
            ))}
          </div>
        ) : (
          <div className="choices">
            <div role="radiogroup" aria-label={step === 1 ? 'Occasion' : 'Budget'}>
              {choices.map(value => (
                <label key={value}>
                  <input type="radio" name={'survey-' + step}
                    checked={typeof value === 'number' ? draft.budget === value : draft.occasion === value}
                    onChange={() => setDraft(typeof value === 'number' ? { ...draft, budget: value } : { ...draft, occasion: value })} />
                  {typeof value === 'number' ? budgetLabel(value) : value}
                </label>
              ))}
            </div>
            <img src={image} alt="" />
          </div>
        )}
        <div className="advance">
          {step > 0 && <button className="inline" onClick={() => setStep(step - 1)}><ArrowLeft /> Back</button>}
          <button className="primary" disabled={!step && !draft.styles.length}
            onClick={() => step === 2 ? finish(draft) : setStep(step + 1)}>
            {step === 2 ? 'See my outfits' : 'Continue'} <ArrowRight />
          </button>
        </div>
      </main>
    </div>
  )
}

type Closet = { owned: string[]; onOwn: (id: string) => void }

function Wardrobe({ owned, onOwn }: Closet) {
  const [filter, setFilter] = useState('All pieces')
  const filters = ['All pieces', 'Owned', ...new Set(listings.map(item => item.category))]
  const pieces = listings.filter(item =>
    filter === 'All pieces' || (filter === 'Owned' ? owned.includes(item.id) : item.category === filter),
  )
  return (
    <>
      <h1 tabIndex={-1}>My <em>wardrobe</em></h1>
      <p className="intro">Select pieces like the ones in your closet. We’ll leave their cost out of each outfit.</p>
      <div className="filters">
        {filters.map(name => <button key={name} aria-pressed={name === filter}
          onClick={() => setFilter(name)}>{name}</button>)}
      </div>
      <section className="closet-grid" aria-label="Wardrobe pieces">
        {pieces.map(piece => (
          <button key={piece.id} className="closet-item"
            aria-pressed={owned.includes(piece.id)} onClick={() => onOwn(piece.id)}>
            <img src={piece.image} alt="" /><i className="mark"><Check /></i>
            <strong>{piece.name}</strong>
            <span>{owned.includes(piece.id) ? 'In my wardrobe' : piece.brand}</span>
          </button>
        ))}
      </section>
      {!pieces.length && <button className="inline" onClick={() => setFilter('All pieces')}>Add your first piece <ArrowRight /></button>}
    </>
  )
}

function Piece({ piece, owned, onOwn }: { piece: Listing } & Closet) {
  const [open, setOpen] = useState(false)
  const have = owned.includes(piece.id)
  const offers = offersFor(piece)
  return (
    <li className="piece">
      <div className="piece-inner">
        <img src={piece.image} alt="" />
        <div>
          <h3>{piece.name}</h3>
          <p>{piece.brand}{!have && ' · From $' + offers[0].price}</p>
          <button className="inline comparison" aria-expanded={open}
            aria-label={'Compare prices for ' + piece.name}
            onClick={() => setOpen(!open)}>Compare prices <ChevronDown /></button>
        </div>
        <button aria-pressed={have} className="own" aria-label={(have ? 'Owned, ' : 'I own this, ') + piece.name}
          onClick={() => onOwn(piece.id)}>{have && <Check />} {have ? 'Owned' : 'I own this'}</button>
      </div>
      {open && (
        <div className="prices">
          <p>Sample prices · Check the store for current pricing and availability.</p>
          {offers.map(offer => (
            <a key={offer.url} href={offer.url} target="_blank" rel="noopener noreferrer">
              {offer.store} <strong>${offer.price}</strong>
            </a>
          ))}
        </div>
      )}
    </li>
  )
}

type Outfit = {
  look: Post
  saved: boolean
  onSave: () => void
}

function LookDetail({ look, saved, onSave, onBack, ...closet }: Outfit & Closet & { onBack: () => void }) {
  return (
    <>
      <button className="inline go-back" onClick={onBack}><ArrowLeft /> Back</button>
      <article className="detail">
        <img src={look.image} alt={look.title} />
        <div>
          <p className="caption">{look.aesthetic}</p>
          <h1 tabIndex={-1}>{look.title}</h1>
          {!look.sourceUrl && <p className="intro">{tipFor(look)}</p>}
          <button className="primary flag-look" onClick={onSave} aria-pressed={saved}
            aria-label={saved ? 'Remove flag from ' + look.title : 'Flag ' + look.title}
            title={saved ? 'Flagged' : 'Flag this look'}>
            <Flag className="flag-icon" fill={saved ? 'currentColor' : 'none'} />
          </button>
          {look.sourceUrl ? <a className="inline" href={look.sourceUrl} target="_blank" rel="noreferrer">View on Pinterest</a> : <><h2>Outfit pieces</h2>
          <ul>
            {piecesFor(look).map(piece => <Piece key={piece.id} piece={piece} {...closet} />)}
          </ul>
          <div className="total">Missing pieces <strong>${estimate(look, closet.owned)}</strong></div>
          <p className="note">Sample prices in USD. Tax and shipping are excluded.</p></>}
        </div>
      </article>
    </>
  )
}

function LookCard({ look, saved, onSave, liked, onLike, onOpen, owned, budget }: Outfit & {
  liked: boolean
  onLike: () => void
  onOpen: () => void
  owned: string[]
  budget: number
}) {
  const cost = estimate(look, owned)
  const outfitSheet = useRef<HTMLDialogElement>(null)
  const pieces = look.sourceUrl ? [] : piecesFor(look)
  const over = budget > 0 && cost > budget
  return (
    <article className="look-card">
      <button className="look" onClick={onOpen}>
        <img src={look.image} alt="" />
        <div className="look-caption">
        <h2>{look.title}</h2>
        <span>{look.sourceUrl ? 'Runway' : cost ? '$' + cost + ' for missing pieces' : 'All in your wardrobe'}</span>
        {over && <span className="over">Over budget by ${cost - budget}</span>}
        </div>
      </button>
      <div className="card-actions">
        <button className="fav like-button" aria-label={(liked ? 'Unlike ' : 'Like ') + look.title}
          aria-pressed={liked} onClick={onLike}>
          <Heart className="like-heart" fill={liked ? 'currentColor' : 'none'} />
        </button>
        <button className="card-flag" aria-label={(saved ? 'Remove flag from ' : 'Flag ') + look.title}
          title={saved ? 'Flagged' : 'Flag this look'}
          aria-pressed={saved} onClick={onSave}>
          <Flag className="flag-icon" fill={saved ? 'currentColor' : 'none'} />
        </button>
      </div>
      <button className="outfit-dots" aria-label={'Show outfit pieces for ' + look.title}
        aria-haspopup="dialog" onClick={() => outfitSheet.current?.showModal()}>•••</button>
      <dialog ref={outfitSheet} className="outfit-sheet" aria-labelledby={'pieces-' + look.id}>
        <button className="close" aria-label="Close" onClick={() => outfitSheet.current?.close()}><X /></button>
        <h2 id={'pieces-' + look.id}>Outfit pieces</h2>
        <p>{look.title}</p>
        {pieces.length ? <ul>{pieces.map(piece => <li key={piece.id}>{piece.name}</li>)}</ul> : <p>NA</p>}
      </dialog>
    </article>
  )
}

function Plan({ profile, choose }: { profile: Profile; choose: (plus: boolean) => void }) {
  const look = recommend(profile, [])[0]
  return (
    <main className="plan">
      <img src={look.image} alt={look.title} className={look.image.endsWith('/look-7.webp') ? 'flat-lay' : undefined} />
      <div>
        <p className="caption">Made for you</p>
        <h1 tabIndex={-1}>FORM+</h1>
        <h2>More looks from <em>your closet.</em></h2>
        <p className="intro">Get outfit ideas that put more of your own pieces first, with styling tips and price comparisons for what’s missing.</p>
        <p className="cost"><strong>$5</strong> / month</p>
        <button className="primary" onClick={() => choose(true)}>Start FORM+ preview <ArrowRight /></button>
        <button className="later" onClick={() => choose(false)}>Maybe later</button>
        <p className="note">Simulated AI and billing. No payment or renewal.</p>
      </div>
    </main>
  )
}

function Membership({ active, togglePlus }: { active: boolean; togglePlus: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className="membership" onClick={() => ref.current?.showModal()}>FORM+</button>
      <dialog ref={ref} aria-labelledby="plus-title">
        <button className="close" aria-label="Close" onClick={() => ref.current?.close()}><X /></button>
        <p className="caption">FORM+ · $5 / month</p>
        <h2 id="plus-title">Wear more of <em>what you own.</em></h2>
        <p className="intro">Let your AI stylist start with your wardrobe. FORM+ puts looks that use more of your pieces first.</p>
        <p className="note">This preview simulates the subscription and styling. No payment or sign-up required.</p>
        <button className="primary" onClick={() => { togglePlus(); ref.current?.close() }}>
          {active ? 'End preview' : 'Try FORM+'} <ArrowRight />
        </button>
      </dialog>
    </>
  )
}

function ProfileChip() {
  return (
    <button className="profile-chip" aria-label="Open Sample demo profile" title="Sample demo profile">
      <img src="/images/street-11.jpg" alt="" />
      <span>Sample demo</span>
    </button>
  )
}

const pages = ['For you', 'Flagged', 'Wardrobe'] as const

const runwayPosts: Post[] = [
  ['Fashion runway aesthetic', 'c8/cf/74/c8cf74c606f1221846b8dfe35a20e610'],
  ['Runway study I', '00/43/19/0043194d578a3c672f014f93a9952e30'],
  ['Runway study II', 'b3/bd/63/b3bd63b4fbb60c280a74c31d2929d47b'],
  ['Runway study III', '51/f5/9f/51f59f852c48b0b4e7e221cbeeca83b9'],
].map(([title, photo], index) => ({
  id: 'runway-' + photo.split('/').pop(), title, image: 'https://i.pinimg.com/736x/' + photo + '.jpg',
  type: 'inspiration', aesthetic: 'Runway', user: '', likes: 0, price: 0,
  sourceUrl: index === 0 ? 'https://www.pinterest.com/pin/849632285969295525/' :
    'https://www.pinterest.com/ideas/number-nine-fashion-runway/945810836822/',
}))

export default function StylistSite() {
  const [data, update] = useState(restore)
  const { owned, saved, profile, plus, prioritize } = data
  const liked = data.liked ?? []
  const [retake, setRetake] = useState(false)
  const [pending, setPending] = useState<Profile | null>(null)
  const [page, setPage] = useState<typeof pages[number]>('For you')
  const [pageDirection, setPageDirection] = useState(1)
  const [selected, setSelected] = useState<Post | null>(null)
  const previousScroll = useRef(0)
  const [storageError, setStorageError] = useState(false)
  const [loadedCount, setLoadedCount] = useState(6)
  const loadMoreRef = useRef<HTMLDivElement | null>(null)

  function setData(next: Preferences) {
    update(next)
    try { storageForMode().setItem(key, JSON.stringify(next)) }
    catch { setStorageError(true) }
  }

  useLayoutEffect(() => {
    document.querySelector('h1')?.focus({ preventScroll: true })
    window.scrollTo(0, selected ? 0 : previousScroll.current)
  }, [page, selected, retake, profile, pending])

  useEffect(() => {
    setLoadedCount(6)
  }, [page, profile])

  useEffect(() => {
    const sentinel = loadMoreRef.current
    if (!sentinel || selected || page === 'Wardrobe') return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setLoadedCount(count => Math.min(count + 6, posts.length + runwayPosts.length))
    }, { rootMargin: '500px 0px' })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [page, profile, selected, loadedCount])

  function go(target: typeof page) {
    const currentIndex = pages.indexOf(page)
    const nextIndex = pages.indexOf(target)
    if (nextIndex !== currentIndex) setPageDirection(nextIndex > currentIndex ? 1 : -1)
    previousScroll.current = 0
    setSelected(null)
    setPage(target)
    window.scrollTo(0, 0)
  }

  if (pending) return <Plan profile={pending} choose={activate => {
    setData({ ...data, profile: pending, plus: activate, prioritize: activate })
    setPending(null)
  }} />
  if (!profile || retake) return <Survey profile={profile} finish={value => {
    if (!profile) return setPending(value)
    setData({ ...data, profile: value })
    setRetake(false)
    go('For you')
  }} />

  const recommended = recommend(profile, owned)
  const ranked = [
    ...recommended,
    ...posts.filter(look => !recommended.some(item => item.id === look.id)),
  ]
  if (plus && prioritize) {
    const count = (look: Post) => piecesFor(look).filter(item => owned.includes(item.id)).length
    const over = (look: Post) => Number(profile.budget > 0 && estimate(look, owned) > profile.budget)
    ranked.sort((a, b) => over(a) - over(b) || count(b) - count(a))
  }
  const feed = [...runwayPosts, ...ranked]
  const visible = page === 'Flagged' ? feed.filter(look => saved.includes(look.id)) : feed
  const loaded = visible.slice(0, loadedCount)
  const closet = { owned, onOwn: (id: string) => setData({ ...data, owned: toggle(owned, id) }) }
  const outfit = (look: Post) => ({
    look, saved: saved.includes(look.id),
    onSave: () => setData({ ...data, saved: toggle(saved, look.id) }),
  })
  const like = (look: Post) => ({
    liked: liked.includes(look.id),
    onLike: () => setData({ ...data, liked: toggle(liked, look.id) }),
  })

  return (
    <>
      <header className="masthead">
        <nav
          className="section-nav"
          style={{ '--active-nav': pages.indexOf(page) } as CSSProperties}
        >
          {pages.map(tab => (
            <button key={tab} aria-current={tab === page && !selected ? 'page' : undefined}
              onClick={() => go(tab)}>{tab}</button>
          ))}
          <ProfileChip />
        </nav>
        <Membership active={plus} togglePlus={() => setData({ ...data, plus: !plus, prioritize: !plus })} />
      </header>
      <main
        className="results"
        data-direction={pageDirection > 0 ? 'forward' : 'backward'}
        key={selected ? 'detail-' + selected.id : page}
      >
        {storageError && <p role="alert">Storage is unavailable. Your changes will last until you reload.</p>}
        {selected ? <LookDetail {...outfit(selected)} {...closet} onBack={() => setSelected(null)} />
          : page === 'Wardrobe' ? <Wardrobe {...closet} />
          : <>
            <div className="desktop-results">
            {page === 'For you' ? (
              <>
                <div className="heading">
                  <h1 tabIndex={-1}>Your <em>outfits</em></h1>
                  <button className="inline" onClick={() => setRetake(true)}><SlidersHorizontal /> Retake survey</button>
                </div>
                <p className="intro">{[...profile.styles, profile.occasion, budgetLabel(profile.budget)].join(' · ')}</p>
                {plus && <label className="priority">
                  <input type="checkbox" checked={prioritize}
                    onChange={() => setData({ ...data, prioritize: !prioritize })} />
                  Prioritize my wardrobe
                </label>}
                <p className="note">Style preview · Sample prices in USD.</p>
              </>
            ) : <h1 tabIndex={-1}>Flagged <em>looks</em></h1>}
            {!visible.length && <div className="empty">
              <p>Tap the flag on a look to keep it here.</p>
              <button className="primary" onClick={() => go('For you')}>Explore outfits <ArrowRight /></button>
            </div>}
            <section className="look-grid" data-flagged={page === 'Flagged'} aria-label="Outfits">
              {loaded.map(look => <LookCard key={look.id} {...outfit(look)} {...like(look)} owned={owned} budget={profile.budget} onOpen={() => {
                previousScroll.current = window.scrollY
                setSelected(look)
              }} />)}
            </section>
            {loaded.length < visible.length && <div ref={loadMoreRef} className="feed-load-sentinel" aria-hidden="true" />}
            </div>
          </>}
      </main>
    </>
  )
}
