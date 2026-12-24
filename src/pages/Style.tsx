import { shareLink } from '../share'
import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  Download,
  Heart,
  Plus,
  Repeat2,
  Share2,
  Shirt,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  DemoNote,
  Empty,
  IconButton,
  Modal,
  PageHeading,
  SaveDialog,
  Select,
  Upload,
} from '../components'
import { aesthetics, brands, sellers } from '../data'
import type { Post } from '../data'
import { defaultStyle, uid, useStore } from '../store'
import type { StyleProfile } from '../store'
import {
  allPieces,
  availablePieces,
  categories as clothingCategories,
  lookPreview,
  occasionMatches,
  paletteSamples,
  photoItems,
  recommend,
  required,
  samplePalette,
  totalOf,
} from './stylistLogic'
import type {
  Piece,
  Preferences,
  Recommendation,
  SavedLook,
} from './stylistLogic'
import './stylist.css'

const sampleLooks: Record<string, number> = {
  Minimalism: 3,
  Workwear: 1,
  'Japanese streetwear': 6,
  Archive: 12,
  Y2K: 4,
  Gorpcore: 5,
}

export function Onboarding() {
  const { state, update, toast, money } = useStore()
  const [step, setStep] = useState(0)
  const [style, setStyle] = useState<StyleProfile>(
    state.style.complete ? state.style : { ...defaultStyle },
  )
  const [q, setQ] = useState('')
  const [done, setDone] = useState(state.style.complete)
  const [votes, setVotes] = useState<Record<string, string>>(() =>
    Object.fromEntries([
      ...style.aesthetics.map((a) => [a, 'like']),
      ...(style.dislikes ?? []).map((a) => [a, 'dislike']),
    ]),
  )
  const change = (
    key: keyof StyleProfile,
    value: string | string[] | number | boolean,
  ) => setStyle({ ...style, [key]: value })
  const pick = (key: 'brands' | 'aesthetics', value: string) =>
    change(
      key,
      style[key].includes(value)
        ? style[key].filter((x) => x !== value)
        : [...style[key], value],
    )
  const complete = () => {
    if (!style.experience) {
      toast('Choose the experience that feels most like you.')
      setStep(0)
      return
    }
    if (
      !Number.isFinite(style.budget) ||
      style.budget < 0 ||
      style.budget > 10000
    ) {
      toast('Choose an outfit budget between $0 and $10,000.')
      return
    }
    const dislikes = Object.keys(votes).filter((a) => votes[a] === 'dislike')
    const next = {
      ...style,
      dislikes,
      aesthetics: style.aesthetics.length
        ? style.aesthetics
        : Object.keys(sampleLooks)
            .filter((a) => !dislikes.includes(a))
            .slice(0, 2),
      complete: true,
    }
    setStyle(next)
    update((s) => ({ ...s, style: next }))
    setDone(true)
    window.scrollTo(0, 0)
  }
  const suggestedBrands = [
    ...new Set([
      ...style.brands,
      ...brands
        .filter((b) => style.aesthetics.includes(b.aesthetic))
        .map((b) => b.name),
    ]),
  ].slice(0, 3)
  const firstFit = done
    ? recommend(
        state,
        allPieces(state),
        {
          budget: style.budget,
          aesthetic: style.aesthetics[0] || 'Workwear',
          occasion: 'Everyday',
          influences: style.influences,
          palette: style.colors,
          useWardrobe: true,
          tradesOnly: false,
          brandsOnly: false,
          exact: false,
          source: style.preference,
        },
        [],
      ).pieces
    : []
  return (
    <div className="page onboarding-page">
      <Link className="back-link" to="/">
        <ArrowLeft size={15} />
        Back to discovery
      </Link>
      {done ? (
        <div className="dna-result">
          <div className="eyebrow">A STARTING POINT. NEVER A BOX.</div>
          <h1>
            Your style, <em>taking shape.</em>
          </h1>
          <p>
            Think of this as a conversation with your wardrobe. Keep what feels
            right. Explore the rest.
          </p>
          <div className="dna-images">
            {style.aesthetics.slice(0, 3).map((a) => (
              <div key={a}>
                <img
                  src={'/collection/look-' + (sampleLooks[a] || 10) + '.webp'}
                  alt={`${a} style inspiration`}
                />
                <span>{a}</span>
              </div>
            ))}
          </div>
          <div className="dna-details">
            <div>
              <span className="eyebrow">YOUR PALETTE</span>
              <div className="swatches">
                {paletteSamples[style.colors].map((c) => (
                  <span key={c} style={{ background: c }} />
                ))}
              </div>
              <p>{style.colors}</p>
            </div>
            <div>
              <span className="eyebrow">YOUR SHAPES</span>
              <h3>
                {style.silhouette === 'A mix' ? 'Mixed' : style.silhouette}{' '}
                silhouettes
              </h3>
              <p>
                {style.silhouette === 'Fitted'
                  ? 'Try a close-cut layer under a tailored shirt.'
                  : style.silhouette === 'Oversized'
                    ? 'Balance a roomy jacket with a simple tee underneath.'
                    : 'Pair a relaxed shirt with straight trousers and an easy layer.'}
              </p>
            </div>
            <div>
              <span className="eyebrow">YOUR STARTING POINT</span>
              <h3>
                {suggestedBrands.join(' · ') || 'Uniqlo · Carhartt · COS'}
              </h3>
              <p>
                Up to ${style.budget} for an outfit. {style.preference}.
              </p>
            </div>
          </div>
          {!!firstFit.length && (
            <section className="dna-suggestion">
              <h2>A look to try · {money(totalOf(firstFit))}</h2>
              <div>
                {firstFit.map((x) => (
                  <Link
                    key={x.id}
                    to={
                      x.source === 'Your wardrobe'
                        ? '/wardrobe'
                        : '/item/' + x.id
                    }
                  >
                    <img src={x.image} alt={x.name} />
                    <strong>{x.name}</strong>
                    <small>
                      {x.source === 'Your wardrobe'
                        ? 'Already yours'
                        : money(x.price)}
                    </small>
                  </Link>
                ))}
              </div>
            </section>
          )}
          <DemoNote>
            The demo stylist uses your answers and sample listings. Try another
            look whenever you like.
          </DemoNote>
          <div className="button-row">
            <Link className="button" to="/stylist">
              Build your first fit
              <Sparkles size={16} />
            </Link>
            <Link className="button secondary" to="/">
              Explore your feed
              <ArrowRight size={15} />
            </Link>
            <button
              className="text-button"
              onClick={() => {
                setStep(0)
                setDone(false)
                window.scrollTo(0, 0)
              }}
            >
              Refine my answers
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="onboarding-top">
            <span className="eyebrow">YOUR STYLE STARTS HERE</span>
            <span className="small muted">0{step + 1} / 05</span>
          </div>
          <div className="step-bars">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className={i <= step ? 'active' : ''} />
            ))}
          </div>
          <div className="question-heading">
            <h1>
              {
                [
                  'Let’s start where you are.',
                  'What catches your eye?',
                  'The names you come back to.',
                  'Who’s on your moodboard?',
                  'Make it work for your life.',
                ][step]
              }
            </h1>
            <p>
              {
                [
                  'There’s no right answer. Just your starting point.',
                  'Like, pass, or skip. Follow your instinct.',
                  'Choose a few favorites, or discover them later.',
                  'An artist, an aesthetic, a person, a feeling.',
                  'Great style has room for every budget.',
                ][step]
              }
            </p>
          </div>
          {step === 0 && (
            <div className="experience-options">
              {[
                'I don’t know how to dress.',
                'I know what I like, but struggle to build outfits.',
                'I already have a personal style.',
                'I want to explore something new.',
              ].map((text, i) => (
                <button
                  className={style.experience === text ? 'selected' : ''}
                  key={text}
                  onClick={() => change('experience', text)}
                >
                  <span>0{i + 1}</span>
                  <strong>{text}</strong>
                  {style.experience === text ? (
                    <Check size={19} />
                  ) : (
                    <ArrowRight size={19} />
                  )}
                </button>
              ))}
            </div>
          )}
          {step === 1 && (
            <div className="visual-question">
              {Object.keys(sampleLooks).map((a) => (
                <article
                  key={a}
                  className={votes[a] === 'like' ? 'selected' : ''}
                >
                  <img
                    src={'/collection/look-' + sampleLooks[a] + '.webp'}
                    alt={`${a} outfit example`}
                  />
                  <strong>{a}</strong>
                  <div>
                    <IconButton
                      label={`Dislike ${a}`}
                      className={votes[a] === 'dislike' ? 'active' : ''}
                      onClick={() => {
                        setVotes({ ...votes, [a]: 'dislike' })
                        change(
                          'aesthetics',
                          style.aesthetics.filter((x) => x !== a),
                        )
                      }}
                    >
                      <X size={18} />
                    </IconButton>
                    <button
                      className="text-button"
                      aria-pressed={votes[a] === 'skip'}
                      onClick={() => {
                        setVotes({ ...votes, [a]: 'skip' })
                        change(
                          'aesthetics',
                          style.aesthetics.filter((x) => x !== a),
                        )
                      }}
                    >
                      Skip
                    </button>
                    <IconButton
                      label={`Like ${a}`}
                      className={votes[a] === 'like' ? 'active' : ''}
                      onClick={() => {
                        setVotes({ ...votes, [a]: 'like' })
                        change('aesthetics', [
                          ...new Set([...style.aesthetics, a]),
                        ])
                      }}
                    >
                      <Heart
                        size={18}
                        fill={votes[a] === 'like' ? 'currentColor' : 'none'}
                      />
                    </IconButton>
                  </div>
                </article>
              ))}
            </div>
          )}
          {step === 2 && (
            <div className="brand-question">
              <input
                aria-label="Search favorite brands"
                placeholder="Search brands"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <div className="brand-options">
                {brands
                  .filter((b) => b.name.toLowerCase().includes(q.toLowerCase()))
                  .map((b) => (
                    <button
                      className={
                        style.brands.includes(b.name) ? 'selected' : ''
                      }
                      onClick={() => pick('brands', b.name)}
                      key={b.name}
                    >
                      {b.name}
                      {style.brands.includes(b.name) ? (
                        <Check size={16} />
                      ) : (
                        <Plus size={16} />
                      )}
                    </button>
                  ))}
              </div>
              <Link to="/brands">Can’t find your brand? Suggest it.</Link>
            </div>
          )}
          {step === 3 && (
            <div className="influence-question">
              <div className="form-stack">
                <label>
                  Your influences
                  <textarea
                    rows={4}
                    value={style.influences}
                    onChange={(e) => change('influences', e.target.value)}
                    placeholder="Artists, designers, musicians, eras, or aesthetics..."
                  />
                </label>
                <label>
                  An inspiration link (optional)
                  <input
                    type="url"
                    placeholder="https://"
                    value={style.reference || ''}
                    onChange={(e) => change('reference', e.target.value)}
                  />
                </label>
                <p className="small muted">
                  Links are saved as references. We do not fetch or analyze
                  external accounts.
                </p>
              </div>
              <Upload
                label="Add a reference image"
                value={style.referenceImage}
                onImage={(v) => change('referenceImage', v)}
              />
            </div>
          )}
          {step === 4 && (
            <div className="form-stack">
              <div className="budget-options">
                {[49, 100, 250, 500, 750].map((b, i) => (
                  <button
                    className={style.budget === b ? 'selected' : ''}
                    key={b}
                    onClick={() => change('budget', b)}
                  >
                    {
                      ['Under $50', '$50–100', '$100–250', '$250–500', '$500+'][
                        i
                      ]
                    }
                  </button>
                ))}
              </div>
              <label>
                Your maximum outfit budget (USD)
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={style.budget}
                  onChange={(e) => change('budget', Number(e.target.value))}
                />
              </label>
              <div className="form-grid">
                <Select
                  label="Your size (optional)"
                  value={style.size}
                  onChange={(v) => change('size', v)}
                  options={['XS', 'S', 'M', 'L', 'XL', 'Prefer not to say']}
                />
                <Select
                  label="Silhouettes"
                  value={style.silhouette}
                  onChange={(v) => change('silhouette', v)}
                  options={['Relaxed', 'Fitted', 'Oversized', 'A mix']}
                />
                <Select
                  label="Color preferences"
                  value={style.colors}
                  onChange={(v) => change('colors', v)}
                  options={[
                    'Earth tones',
                    'Monochrome',
                    'Bright accents',
                    'Anything goes',
                  ]}
                />
                <Select
                  label="Shopping preference"
                  value={style.preference}
                  onChange={(v) => change('preference', v)}
                  options={[
                    'Secondhand first',
                    'New and secondhand',
                    'Use my wardrobe first',
                  ]}
                />
                <Select
                  label="Footwear (optional)"
                  value={style.footwear || 'Any style'}
                  onChange={(v) => change('footwear', v)}
                  options={[
                    'Any style',
                    'Sneakers',
                    'Boots',
                    'Loafers',
                    'Flats',
                  ]}
                />
                <Select
                  label="Accessories (optional)"
                  value={style.accessories || 'Any style'}
                  onChange={(v) => change('accessories', v)}
                  options={['Any style', 'Bags', 'Caps', 'Skip accessories']}
                />
              </div>
              <fieldset className="dna-categories">
                <legend>Favorite categories (optional)</legend>
                {clothingCategories.map((category) => (
                  <label key={category} className="check-label">
                    <input
                      type="checkbox"
                      checked={style.categories?.includes(category) ?? false}
                      onChange={(e) =>
                        change(
                          'categories',
                          e.target.checked
                            ? [...(style.categories || []), category]
                            : (style.categories || []).filter(
                                (c) => c !== category,
                              ),
                        )
                      }
                    />
                    {category}
                  </label>
                ))}
              </fieldset>
            </div>
          )}
          <div className="question-navigation">
            <button
              className="text-button"
              disabled={step === 0}
              onClick={() => {
                setStep(step - 1)
                window.scrollTo(0, 0)
              }}
            >
              <ArrowLeft size={15} />
              Back
            </button>
            <span className="small muted">
              A few minutes. A little more you.
            </span>
            <button
              className="button"
              onClick={() => {
                if (step === 0 && !style.experience) {
                  toast('Choose an answer to continue.')
                  return
                }
                if (
                  step === 3 &&
                  style.reference &&
                  !/^https?:\/\/[^\s.]+(\.[^\s.]+)+/i.test(style.reference)
                ) {
                  toast(
                    'Use a full web link beginning with https:// or leave this field empty.',
                  )
                  return
                }
                if (step === 4) complete()
                else {
                  setStep(step + 1)
                  window.scrollTo(0, 0)
                }
              }}
            >
              {step === 4 ? 'Find my Style DNA' : 'Continue'}
              {step === 4 ? <Sparkles size={16} /> : <ArrowRight size={16} />}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function stylingTip(
  pieces: Piece[],
  prefs: Preferences,
  original: Post | undefined,
  silhouette: string,
) {
  const layer = pieces.find((x) => x.category === 'Outerwear')
  const top = pieces.find((x) => x.category === 'Tops')!
  const bottom = pieces.find((x) => x.category === 'Bottoms')!
  const shoes = pieces.find((x) => x.category === 'Footwear')!
  const shape = /skirt/i.test(bottom.name)
    ? 'Tuck the top into the skirt to show the waist and let the hem skim the shoes.'
    : /wide|loose|relaxed/i.test(bottom.name)
      ? 'A half tuck balances the volume of the trousers and keeps the waistband visible.'
      : silhouette === 'Fitted'
        ? 'Tuck in the top and keep the hem of your trousers just above your shoes.'
        : 'Wear the top loose and turn the trouser cuffs once to show off the shoes.'
  const notes = [shape]
  if (prefs.occasion === 'A night out')
    notes.push('Try one silver accessory to catch the light.')
  if (prefs.occasion === 'Creative work')
    notes.push('A rolled sleeve gives this workday outfit a casual edge.')
  if (original && layer)
    notes.push(
      'The ' +
        layer.name.toLowerCase() +
        ' keeps the layered profile of this ' +
        original.aesthetic.toLowerCase() +
        ' reference.',
    )
  else if (layer)
    notes.push(
      'Wear the ' +
        layer.name.toLowerCase() +
        ' open so the ' +
        top.name.toLowerCase() +
        ' shows through.',
    )
  else if (original)
    notes.push(
      'The ' +
        bottom.name.toLowerCase() +
        ' and ' +
        shoes.name.toLowerCase() +
        ' carry the ' +
        original.aesthetic.toLowerCase() +
        ' influence.',
    )
  if (bottom.color === shoes.color)
    notes.push(
      'Matching the ' +
        bottom.color.toLowerCase() +
        ' bottoms and shoes makes one continuous line.',
    )
  return notes.join(' ')
}

export function Stylist() {
  const [params] = useSearchParams()
  return <FitStudio key={params.toString()} params={params} />
}

function FitStudio({ params }: { params: URLSearchParams }) {
  const { state, update, money, toast } = useStore()
  const pool = allPieces(state)
  const byId = (id: string) => pool.find((p) => p.id === id)
  const resolvePieces = (ids: string[]) =>
    ids.map(byId).filter((p): p is Piece => !!p)
  const saved: SavedLook | undefined = state.savedOutfits.find(
    (s) => s.id === params.get('fit'),
  )
  const boardId = params.get('board') || saved?.boardId
  const board = state.boards.find((b) => b.id === boardId)
  const boardPosts =
    board?.items
      .map((id) => state.posts.find((p) => p.id === id))
      .filter((p) => !!p) ?? []
  const inspiration = params.get('remix') || saved?.inspiration
  const original =
    state.posts.find((p) => p.id === inspiration) || boardPosts[0]
  const creator =
    sellers.find((s) => s.id === original?.user)?.handle || state.profile.handle
  const anchorId = params.get('piece') || saved?.anchorId
  const anchor = anchorId ? byId(anchorId) : undefined
  const boardPieces =
    board?.items.flatMap(
      (id) => state.savedOutfits.find((o) => o.id === id)?.items ?? [id],
    ) || []
  const references = resolvePieces([
    ...new Set([
      ...(anchor ? [anchor.id] : []),
      ...boardPieces,
      ...photoItems(original),
      ...boardPosts.slice(1).flatMap(photoItems),
    ]),
  ])
  const shared = params.get('selection')?.split(',').slice(0, 5) || []
  const initialIds = saved?.items || shared
  const initialPieces = resolvePieces(initialIds)
  const sharing = shared.length > 0
  const linkBudget =
    sharing && params.has('budget') ? Number(params.get('budget')) : NaN
  const preset = (field: string, choices: string[], fallback: string) => {
    const value = params.get(field) || ''
    return sharing && choices.includes(value) ? value : fallback
  }
  const preferences = saved?.preferences
  const monochrome =
    references.filter((x) => /black|white|grey|charcoal/i.test(x.color))
      .length >= 2
  const [draft, setDraft] = useState<Preferences>(() => ({
    budget:
      Number.isFinite(linkBudget) && linkBudget >= 0
        ? Math.min(10000, linkBudget)
        : (preferences?.budget ?? state.style.budget),
    aesthetic: preset(
      'style',
      aesthetics,
      preferences?.aesthetic ||
        original?.aesthetic ||
        anchor?.aesthetic ||
        references[0]?.aesthetic ||
        state.style.aesthetics[0] ||
        'Workwear',
    ),
    palette: preset(
      'palette',
      Object.keys(paletteSamples),
      preferences?.palette || (monochrome ? 'Monochrome' : state.style.colors),
    ),
    occasion: preset(
      'occasion',
      Object.keys(occasionMatches),
      preferences?.occasion || 'Everyday',
    ),
    influences: preferences?.influences ?? state.style.influences,
    exact:
      references.length > 0 &&
      (sharing
        ? params.get('exact') === '1'
        : (preferences?.exact ?? !!anchor)),
    source:
      preferences?.source ||
      (state.style.preference === 'New and secondhand'
        ? 'New and secondhand'
        : 'Secondhand first'),
    useWardrobe: preferences?.useWardrobe ?? true,
    tradesOnly: preferences?.tradesOnly ?? false,
    brandsOnly: preferences?.brandsOnly ?? false,
  }))
  const [canReopen] = useState(
    () =>
      initialPieces.length === initialIds.length &&
      required.every((c) => initialPieces.some((p) => p.category === c)) &&
      new Set(initialPieces.map((p) => p.category)).size ===
        initialPieces.length &&
      totalOf(initialPieces) <= draft.budget,
  )
  const [applied, setApplied] = useState(draft)
  const [current, setCurrent] = useState<Recommendation>(() => {
    if (canReopen) return { pieces: initialPieces, minimum: 0 }
    return recommend(state, pool, draft, references)
  })
  const { pieces, issue, minimum } = current
  const [photo, setPhoto] = useState(state.style.referenceImage || '')
  const [paletteHint, setPaletteHint] = useState('')
  const [slot, setSlot] = useState('')
  const [saving, setSaving] = useState('')
  const [sharingLink, setSharingLink] = useState('')
  const [busy, setBusy] = useState(false)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const [openPrefs, setOpenPrefs] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [changed, setChanged] = useState(false)
  const workspace = useRef<HTMLElement>(null)
  const total = totalOf(pieces)
  const limit = draft.budget
  const withinBudget =
    Number.isFinite(limit) && limit <= 10000 && total <= limit
  const selection = pieces.map((p) => p.id)
  const selected = pieces.find((x) => x.category === slot)
  const swaps = availablePieces(state, pool, draft)
    .filter(
      (x) =>
        x.category === slot &&
        x.id !== selected?.id &&
        x.price + total - (selected?.price ?? 0) <= limit + 0.001,
    )
    .sort((a, b) => a.price - b.price)
  const ownedCount = pieces.filter((x) => x.source === 'Your wardrobe').length
  const lookName = applied.aesthetic + ' · ' + applied.occasion
  const existing = state.savedOutfits.find(
    (o: SavedLook) =>
      o.name === lookName &&
      o.items.join(',') === selection.join(',') &&
      o.inspiration === original?.id &&
      o.anchorId === anchor?.id &&
      o.boardId === board?.id,
  )
  const published = state.posts.find((post) => post.id === existing?.id)
  const missing =
    (!!params.get('fit') && !saved) ||
    (!!anchorId && !anchor) ||
    (!!boardId && !board) ||
    (!!inspiration && !original) ||
    (initialIds.length > 0 && !canReopen)
  const change = <K extends keyof Preferences>(
    key: K,
    value: Preferences[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }))
    setChanged(true)
  }

  function generate(cheapest = false, settings = draft) {
    if (
      settings.budget < 0 ||
      settings.budget > 10000 ||
      !Number.isFinite(settings.budget)
    ) {
      toast('Enter an outfit budget between $0 and $10,000.')
      return
    }
    const avoidRepeats =
      attempt > 0 && !changed && !cheapest && settings === draft
    const result = recommend(
      state,
      pool,
      settings,
      references,
      avoidRepeats ? pieces : [],
      cheapest,
    )
    setDraft(settings)
    setApplied(settings)
    setChanged(false)
    setAttempt(attempt + 1)
    setCurrent(result)
    if (result.pieces.length)
      toast('Your local demo fit is ready. Swap a piece to make it your own.')
    if (window.matchMedia('(max-width: 780px)').matches)
      workspace.current?.scrollIntoView({ block: 'start' })
  }
  function adjustPiece(next?: Piece) {
    const updated = selected
      ? pieces.flatMap((p) => (p === selected ? (next ? [next] : []) : [p]))
      : next
        ? [...pieces, next]
        : pieces
    setCurrent({ pieces: updated, minimum: 0 })
    setSlot('')
    if (
      selected &&
      draft.exact &&
      references.some((x) => x.id === selected.id)
    ) {
      setDraft({ ...draft, exact: false })
      setApplied({ ...applied, exact: false })
    }
    toast(next ? next.name + ' added.' : 'Layer removed.')
  }
  async function onPhoto(src: string) {
    setPhoto(src)
    setPaletteHint('Reading colors…')
    try {
      const suggested = await samplePalette(src)
      change('palette', suggested)
      setPaletteHint('Suggested palette · ' + suggested)
    } catch {
      setPaletteHint('Choose a palette below to match this reference.')
    }
  }

  function persist() {
    const record: SavedLook = {
      id: existing?.id ?? uid('outfit'),
      name: lookName,
      items: selection,
      total,
      inspiration: original?.id,
      anchorId: anchor?.id,
      boardId: board?.id,
      preferences: { ...applied, budget: limit },
    }
    update((s) => ({
      ...s,
      savedOutfits: existing
        ? s.savedOutfits.map((o) => (o.id === record.id ? record : o))
        : [record, ...s.savedOutfits],
    }))
    return record.id
  }
  async function publish() {
    setBusy(true)
    try {
      const preview = await lookPreview(pieces)
      const id = persist()
      const post: Post = {
        id,
        user: 'me',
        title: lookName,
        image: preview,
        price: total,
        type: 'outfit',
        likes: 0,
        items: selection,
        brands: [...new Set(pieces.map((x) => x.brand))],
        remixOf: original?.id,
        aesthetic: applied.aesthetic,
      }
      update((s) => ({ ...s, posts: [post, ...s.posts] }))
      toast('Your look is on your local community feed.')
    } catch {
      toast('Couldn’t load a piece photo. Try replacing it before publishing.')
    } finally {
      setBusy(false)
    }
  }
  function share() {
    const params = new URLSearchParams({
      selection: selection.join(','),
      style: applied.aesthetic,
      occasion: applied.occasion,
      palette: applied.palette,
      budget: String(limit),
    })
    if (original) params.set('remix', original.id)
    if (anchor) params.set('piece', anchor.id)
    if (applied.exact && !board) params.set('exact', '1')
    setSharingLink('/stylist?' + params.toString())
  }
  async function download() {
    try {
      const a = document.createElement('a')
      a.href = await lookPreview(pieces)
      a.download = lookName + '.jpg'
      a.click()
    } catch {
      toast('The outfit photo couldn’t be created. Check your piece photos.')
    }
  }

  return (
    <div className="page fit-page">
      <PageHeading
        eyebrow="AI STYLIST  /  LOCAL DEMO"
        title={original ? 'Remix Fit' : 'The fit builder'}
        description={
          original
            ? 'Keep the details you like and find pieces that fit your budget.'
            : 'Start with your wardrobe. Fill the gaps with pieces you can afford.'
        }
      >
        <Link to="/wardrobe" className="text-button">
          <Shirt size={17} />
          My wardrobe
        </Link>
        <Link to="/onboarding" className="button secondary">
          <Sparkles size={15} />
          {state.style.complete ? 'Your Style DNA' : 'Find your Style DNA'}
        </Link>
      </PageHeading>
      {missing && attempt === 0 && (
        <p className="info-strip">
          We couldn’t reopen the original look with this budget and the pieces
          available here.
        </p>
      )}
      <div className="fit-layout">
        <aside className="fit-options">
          {original && (
            <div className="fit-reference">
              <Link to={'/post/' + original.id} className="fit-ref-photo">
                <img src={original.image} alt={original.title} />
              </Link>
              <div>
                <span className="eyebrow">Inspiration</span>
                <Link className="ref-title" to={'/post/' + original.id}>
                  {original.title}
                </Link>
                <Link className="ref-user" to={'/profile/' + original.user}>
                  @{creator}
                </Link>
                {original.price > 0 && (
                  <span className="ref-cost">
                    Sample look · {money(original.price)}
                  </span>
                )}
              </div>
            </div>
          )}
          {board && (
            <Link className="fit-source" to={'/board/' + board.id}>
              <Bookmark size={16} />
              {board.name}
              <ArrowUpRight size={15} />
            </Link>
          )}
          {anchor && (
            <Link
              className="fit-source"
              to={
                anchor.source === 'Your wardrobe'
                  ? '/wardrobe'
                  : '/item/' + anchor.id
              }
            >
              <img src={anchor.image} alt="" />
              <span>
                {anchor.name}
                <small>
                  {anchor.source === 'Your wardrobe'
                    ? 'Already yours'
                    : money(anchor.price)}
                </small>
              </span>
              <ArrowUpRight size={15} />
            </Link>
          )}
          <form
            className={openPrefs ? 'prefs-open' : 'prefs-closed'}
            onSubmit={(e) => {
              e.preventDefault()
              generate()
            }}
          >
            <div className="fit-budget">
              <label htmlFor="fit-budget">Maximum budget</label>
              <div className="fit-amount">
                <span>USD</span>
                <input
                  type="number"
                  aria-label="Budget in USD"
                  id="exact-budget"
                  min="0"
                  max="10000"
                  step="0.01"
                  value={limit}
                  onChange={(e) => change('budget', Number(e.target.value))}
                />
              </div>
            </div>
            <input
              id="fit-budget"
              type="range"
              min="0"
              max={Math.max(500, Math.ceil(limit / 100) * 100)}
              step="5"
              value={limit}
              onChange={(e) => change('budget', Number(e.target.value))}
            />
            <div className="fit-preset">
              {[50, 100, 150, 250].map((b) => (
                <button
                  type="button"
                  key={b}
                  aria-pressed={limit === b}
                  onClick={() => change('budget', b)}
                >
                  {'$' + b}
                </button>
              ))}
            </div>
            <button
              className="mobile-options"
              type="button"
              aria-expanded={openPrefs}
              onClick={() => setOpenPrefs(!openPrefs)}
            >
              Style, photos & preferences{' '}
              {openPrefs ? <X size={16} /> : <Plus size={16} />}
            </button>
            <Select
              label="Aesthetic"
              value={draft.aesthetic}
              onChange={(v) => change('aesthetic', v)}
              options={aesthetics}
            />
            <Select
              label="Occasion"
              value={draft.occasion}
              onChange={(v) => change('occasion', v)}
              options={Object.keys(occasionMatches)}
            />
            <div className="fit-palette">
              <Select
                label="Palette"
                value={draft.palette}
                onChange={(v) => change('palette', v)}
                options={Object.keys(paletteSamples)}
              />
              <div aria-hidden="true">
                {paletteSamples[draft.palette]?.map((c) => (
                  <span style={{ backgroundColor: c }} key={c} />
                ))}
              </div>
            </div>
            {references.length > 0 && (
              <Select
                label="Match preference"
                value={
                  draft.exact ? 'Keep tagged pieces' : 'Similar alternatives'
                }
                options={['Similar alternatives', 'Keep tagged pieces']}
                onChange={(v) => change('exact', v === 'Keep tagged pieces')}
              />
            )}
            {draft.exact &&
              new Set(references.map((x) => x.category)).size <
                references.length && (
                <small className="muted">
                  This look keeps the first available tagged piece in each
                  category.
                </small>
              )}
            <label className="check-label">
              <input
                type="checkbox"
                checked={draft.useWardrobe}
                onChange={(e) => change('useWardrobe', e.target.checked)}
              />
              Start with my wardrobe
            </label>
            <details
              open={archiveOpen}
              onToggle={(e) => setArchiveOpen(e.currentTarget.open)}
            >
              <summary>
                Photo or artist reference <Plus size={15} />
              </summary>
              <label>
                Artist, influence, or a feeling
                <input
                  value={draft.influences}
                  onChange={(e) => change('influences', e.target.value)}
                  placeholder="e.g. loose vintage denim"
                />
              </label>
              <Upload
                value={photo}
                onImage={onPhoto}
                label="Upload a reference"
              />
              {photo && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => {
                    setPhoto('')
                    setPaletteHint('')
                  }}
                >
                  Remove reference <X size={13} />
                </button>
              )}
              {paletteHint && <p>{paletteHint}</p>}
              <p>
                Photos suggest a palette. Keywords like “canvas” or “denim” help
                match pieces.
              </p>
            </details>
            <details>
              <summary>
                Brands, source & trades <Plus size={15} />
              </summary>
              <Select
                label="Source preference"
                value={draft.source}
                onChange={(v) => change('source', v)}
                options={[
                  'Secondhand first',
                  'Secondhand only',
                  'New and secondhand',
                  'New only',
                ]}
              />
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={draft.tradesOnly}
                  onChange={(e) => change('tradesOnly', e.target.checked)}
                />
                Trade-eligible pieces only
              </label>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={draft.brandsOnly}
                  onChange={(e) => change('brandsOnly', e.target.checked)}
                />
                My preferred brands only
              </label>
              <Link className="text-button" to="/onboarding">
                {state.style.brands.join(', ') || 'Choose your favorite brands'}
                <ArrowUpRight size={14} />
              </Link>
              <p>
                These filters apply to marketplace suggestions. The sample
                inventory is mostly secondhand.
              </p>
            </details>
            <button className="button full" type="submit">
              <Sparkles size={16} />
              {original ? 'Remix this fit' : 'Build my fit'}
            </button>
            <button
              className="text-button fit-cheapest"
              type="button"
              onClick={() => generate(true)}
            >
              Find the lowest-cost fit
              <ArrowRight size={15} />
            </button>
          </form>
        </aside>
        <section ref={workspace} className="fit-workspace">
          {pieces.length ? (
            <>
              <header className="fit-heading">
                <div>
                  <span className="eyebrow">
                    {applied.occasion.toUpperCase()} · {pieces.length} PIECES
                  </span>
                  <h2>{applied.aesthetic}</h2>
                </div>
                <div className="fit-total outfit-summary">
                  <strong>{money(total)}</strong>
                  <span>
                    {total <= limit
                      ? money(Math.max(0, limit - total)) + ' left'
                      : money(total - limit) + ' over budget'}
                  </span>
                </div>
              </header>
              {changed && (
                <div className="fit-stale">
                  <span>
                    {withinBudget
                      ? 'Your settings have changed.'
                      : 'Adjust your budget or update the look before saving or sharing.'}
                  </span>
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => generate()}
                  >
                    Update look <ArrowRight size={14} />
                  </button>
                </div>
              )}
              <div className={'fit-grid count-' + pieces.length}>
                {pieces.map((p) => {
                  const url =
                    p.source === 'Your wardrobe' ? '/wardrobe' : '/item/' + p.id
                  return (
                    <article key={p.id} className="fit-tile">
                      <div className="tile-photo">
                        <Link to={url}>
                          <img src={p.image} alt={p.name} />
                        </Link>
                        <span>{p.category}</span>
                        <button
                          type="button"
                          className="swap-button"
                          onClick={() => setSlot(p.category)}
                          aria-label={'Replace ' + p.name}
                          title={'Replace ' + p.name}
                        >
                          <Repeat2 size={17} />
                        </button>
                      </div>
                      <div className="tile-copy">
                        <Link to={url}>
                          <strong>{p.brand}</strong>
                          <span>{p.name}</span>
                        </Link>
                        <b>
                          {p.source === 'Your wardrobe'
                            ? money(0)
                            : money(p.price)}
                        </b>
                      </div>
                      <div className="tile-meta">
                        <span>
                          {p.size} · {p.source}
                        </span>
                        <button onClick={() => setSlot(p.category)}>
                          Swap
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
              <div className="fit-actions">
                <button
                  className="button"
                  disabled={!withinBudget}
                  onClick={() => setSaving(persist())}
                >
                  <Bookmark
                    size={16}
                    fill={existing ? 'currentColor' : 'none'}
                  />
                  Save this fit
                </button>
                <button
                  className="button secondary"
                  disabled={!withinBudget}
                  onClick={share}
                  aria-label="Share fit"
                >
                  <Share2 size={16} />
                  Share
                </button>
                {published ? (
                  <Link className="text-button" to={'/post/' + published.id}>
                    View your post
                    <ArrowUpRight size={15} />
                  </Link>
                ) : (
                  <button
                    className="text-button"
                    disabled={busy || !withinBudget}
                    onClick={publish}
                  >
                    {busy ? 'Preparing look…' : 'Publish to the community'}
                    <ArrowUpRight size={15} />
                  </button>
                )}
              </div>
              <div className="fit-tips">
                <div>
                  <h3>How to wear it</h3>
                  <p>
                    {stylingTip(
                      pieces,
                      applied,
                      original,
                      state.style.silhouette,
                    )}
                  </p>
                  {ownedCount > 0 && (
                    <p>
                      {ownedCount === 1
                        ? 'One piece is'
                        : ownedCount + ' pieces are'}{' '}
                      already in your wardrobe. The rest comes to {money(total)}{' '}
                      before shipping and tax.
                    </p>
                  )}
                </div>
                <div className="fit-extra">
                  {['Outerwear', 'Accessories'].map((category) =>
                    pieces.some((p) => p.category === category) ? null : (
                      <button
                        key={category}
                        className="text-button"
                        onClick={() => setSlot(category)}
                      >
                        <Plus size={15} />
                        {category === 'Outerwear'
                          ? 'Add outerwear'
                          : 'Add an accessory'}
                      </button>
                    ),
                  )}
                  <Link className="text-button" to="/thrift">
                    Thrift this look <ArrowUpRight size={15} />
                  </Link>
                </div>
              </div>
            </>
          ) : (
            <div className="fit-empty">
              <Shirt size={30} strokeWidth={1.2} />
              <h2>Let’s adjust the fit</h2>
              <p>
                {issue ||
                  'The lowest complete look with these settings is ' +
                    money(minimum) +
                    '. Add pieces you own or try a different budget.'}
              </p>
              <div className="button-row">
                {applied.exact && (
                  <button
                    className="button"
                    onClick={() => generate(false, { ...draft, exact: false })}
                  >
                    Find similar pieces
                  </button>
                )}
                {!issue && minimum <= 10000 && (
                  <button
                    className="button secondary"
                    onClick={() =>
                      generate(true, { ...draft, budget: Math.ceil(minimum) })
                    }
                  >
                    Use a {money(Math.ceil(minimum))} budget
                  </button>
                )}
                {issue && (
                  <button
                    className="button secondary"
                    onClick={() =>
                      generate(false, {
                        ...draft,
                        exact: false,
                        useWardrobe: true,
                        tradesOnly: false,
                        brandsOnly: false,
                        source: 'Secondhand first',
                      })
                    }
                  >
                    Clear filters
                  </button>
                )}
                <Link className="text-button" to="/wardrobe">
                  Add from your closet
                  <ArrowUpRight size={15} />
                </Link>
                <Link className="text-button" to="/thrift">
                  Check the thrift guide
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          )}
          <DemoNote>
            Simulated stylist using item tags, color and budget. These sample
            prices exclude shipping and tax. Check each piece for sizing.
          </DemoNote>
        </section>
      </div>
      {slot && (
        <Modal
          title={
            selected ? 'Replace ' + selected.name : 'Add ' + slot.toLowerCase()
          }
          onClose={() => setSlot('')}
        >
          <p className="muted fit-swap-intro">
            Choose one piece. The rest of your look stays in place.
          </p>
          {selected && !required.includes(slot) && (
            <button
              type="button"
              className="text-button"
              onClick={() => adjustPiece()}
            >
              <X size={15} />
              Remove this layer
            </button>
          )}
          <div className="replacement-list fit-swaps">
            {swaps.map((x) => (
              <button key={x.id} onClick={() => adjustPiece(x)}>
                <img src={x.image} alt="" />
                <span>
                  <strong>{x.name}</strong>
                  <small>
                    {x.brand} · {x.size} · {x.color} · {x.source}
                  </small>
                </span>
                <b>
                  {money(x.price)}
                  <small>
                    {money(total + x.price - (selected?.price ?? 0))} total
                  </small>
                </b>
              </button>
            ))}
          </div>
          {!swaps.length && (
            <p>
              No alternatives fit your current filters and budget. Try raising
              the cap, bringing in your own piece or clearing a filter.
            </p>
          )}
          <Link className="text-button" to="/wardrobe">
            Add a wardrobe piece <ArrowUpRight size={14} />
          </Link>
        </Modal>
      )}
      {saving && <SaveDialog item={saving} onClose={() => setSaving('')} />}
      {sharingLink && (
        <Modal title="Share this look" onClose={() => setSharingLink('')}>
          <div className="fit-share">
            <p>
              This link reopens the selected pieces. Custom uploads and wardrobe
              items stay in this browser.
            </p>
            <input
              aria-label="Link to this outfit"
              readOnly
              value={window.location.origin + sharingLink}
              onFocus={(e) => e.currentTarget.select()}
            />
            <div className="button-row">
              <button
                type="button"
                className="button"
                onClick={() => shareLink(sharingLink, toast)}
              >
                Copy link
                <Share2 size={15} />
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={download}
              >
                Download look
                <Download size={15} />
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function Wardrobe() {
  const { state, update, toast, money } = useStore()
  const [open, setOpen] = useState(false)
  const [missing, setMissing] = useState(false)
  const [photo, setPhoto] = useState('')
  const [category, setCategory] = useState('Tops')
  const [name, setName] = useState('')
  const [brand, setBrand] = useState('')
  const [color, setColor] = useState('Black')
  const [size, setSize] = useState('M')
  const [condition, setCondition] = useState('Good')
  const [notes, setNotes] = useState('')
  const [filter, setFilter] = useState('Everything')
  const wardrobePool = allPieces(state)
  const categories = ['Tops', 'Bottoms', 'Outerwear', 'Footwear', 'Accessories']
  const gaps = categories.filter(
    (c) => !state.wardrobe.some((w) => w.category === c),
  )
  return (
    <div className="page">
      <PageHeading
        eyebrow="THE BEST PLACE TO START? YOUR CLOSET."
        title="Already yours."
        description="Know what you have. Find more ways to wear it."
      >
        <button className="button secondary" onClick={() => setMissing(true)}>
          <Sparkles size={15} />
          What am I missing?
        </button>
        <button className="button" onClick={() => setOpen(true)}>
          <Plus size={16} />
          Add a piece
        </button>
      </PageHeading>
      <div className="tab-links">
        {['Everything', ...categories, 'Saved outfits'].map((c) => (
          <button
            className={filter === c ? 'active' : ''}
            onClick={() => setFilter(c)}
            key={c}
          >
            {c}
          </button>
        ))}
      </div>
      {filter === 'Saved outfits' ? (
        state.savedOutfits.length ? (
          <div className="saved-outfits">
            {state.savedOutfits.map((o) => (
              <div className="info-panel" key={o.id}>
                <Link
                  to={'/stylist?fit=' + o.id}
                  className="wardrobe-preview"
                  aria-label={'Open ' + o.name}
                >
                  {o.items.map((id) => {
                    const piece = wardrobePool.find((p) => p.id === id)
                    return piece ? (
                      <img key={id} src={piece.image} alt={piece.name} />
                    ) : null
                  })}
                </Link>
                <h3>{o.name}</h3>
                <p>
                  {o.items.length} pieces · {money(o.total)} sample cost
                </p>
                <Link className="text-button" to={'/stylist?fit=' + o.id}>
                  Open saved fit
                  <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <Empty
            title="A rotation starts with one fit."
            description="Build a look using what you own and save it here."
          >
            <Link className="button" to="/stylist">
              Open the outfit canvas
            </Link>
          </Empty>
        )
      ) : (
        <div className="product-grid five">
          {state.wardrobe
            .filter((w) => filter === 'Everything' || w.category === filter)
            .map((w) => (
              <article className="wardrobe-card" key={w.id}>
                <div className="product-image">
                  <img src={w.image} alt={w.name} />
                  <IconButton
                    className="save-circle"
                    label={`Remove ${w.name}`}
                    onClick={() => {
                      update((s) => ({
                        ...s,
                        wardrobe: s.wardrobe.filter((x) => x.id !== w.id),
                      }))
                      toast('Piece removed from your wardrobe.')
                    }}
                  >
                    <Trash2 size={16} />
                  </IconButton>
                  <span className="trade-tag">ALREADY YOURS</span>
                </div>
                <strong>{w.name}</strong>
                <p>
                  {w.brand} · {w.category} · {w.size}
                </p>
                <span className="small muted">
                  {w.color} · {w.condition}
                </span>
                {w.notes && <p className="small">{w.notes}</p>}
                <Link className="text-button" to={'/stylist?piece=' + w.id}>
                  Style this piece
                  <ArrowRight size={14} />
                </Link>
              </article>
            ))}
        </div>
      )}
      {open && (
        <Modal title="One more piece of you." onClose={() => setOpen(false)}>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!photo) {
                toast('Add a photo of your piece.')
                return
              }
              update((s) => ({
                ...s,
                wardrobe: [
                  ...s.wardrobe,
                  {
                    id: uid('wardrobe'),
                    name,
                    brand: brand || 'Unbranded',
                    category,
                    color,
                    size,
                    condition,
                    notes,
                    image: photo,
                  },
                ],
              }))
              setOpen(false)
              setName('')
              setPhoto('')
              toast('Added to your wardrobe. The stylist can use it for $0.')
            }}
          >
            <Upload
              value={photo}
              onImage={setPhoto}
              label="Photograph your piece"
            />
            <label>
              Piece name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My favorite white tee"
              />
            </label>
            <label>
              Brand
              <input value={brand} onChange={(e) => setBrand(e.target.value)} />
            </label>
            <div className="form-grid">
              <Select
                label="Category"
                value={category}
                onChange={setCategory}
                options={categories}
              />
              <Select
                label="Color"
                value={color}
                onChange={setColor}
                options={[
                  'Black',
                  'White',
                  'Brown',
                  'Olive',
                  'Indigo',
                  'Other',
                ]}
              />
              <label>
                Size
                <input value={size} onChange={(e) => setSize(e.target.value)} />
              </label>
              <Select
                label="Condition"
                value={condition}
                onChange={setCondition}
                options={['Like new', 'Good', 'Well loved']}
              />
            </div>
            <label>
              Personal notes
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </label>
            <button className="button">
              Add to wardrobe
              <Plus size={15} />
            </button>
          </form>
        </Modal>
      )}
      {missing && (
        <Modal
          title="A little piece. More possibilities."
          onClose={() => setMissing(false)}
        >
          <p>
            Looking at your {state.wardrobe.length} pieces,{' '}
            {gaps.length
              ? 'these categories could open up more combinations:'
              : 'you have the essentials covered. Try a different texture or layer before buying more.'}
          </p>
          {gaps.map((c) => (
            <div className="info-panel" key={c}>
              <h3>{c}</h3>
              <p>
                One versatile{' '}
                {c === 'Footwear'
                  ? 'pair of shoes'
                  : c.toLowerCase().replace(/s$/, '')}{' '}
                could work with your existing{' '}
                {state.wardrobe[0]?.category.toLowerCase() || 'pieces'}. Start
                with neutral colors and a shape you already enjoy.
              </p>
              <Link className="text-button" to={`/marketplace?q=${c}`}>
                Explore secondhand options
                <ArrowRight size={14} />
              </Link>
            </div>
          ))}
          <DemoNote>
            Category coverage analysis only. No image analysis or compatibility
            guarantee.
          </DemoNote>
        </Modal>
      )}
    </div>
  )
}
