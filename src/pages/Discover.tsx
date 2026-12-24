import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import {
  ArrowDown,
  ArrowUpRight,
  ArrowUp,
  Check,
  Grid2X2,
  Grid3X3,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { DiscoveryCard, Empty, Modal, Select } from '../components'
import { aesthetics } from '../data'
import {
  allFilters,
  feedTabs,
  getFeed,
  makeRecommender,
  type Filters,
} from '../feed'
import { useStore } from '../store'
import './discover.css'

const batch = 25
// Retain only the last feed's positions, never the member's photos.
type Visit = {
  key: string
  top: number
  large: boolean
  filterKey: string
  order: Map<string, number>
}
let lastVisit: Visit | undefined
const contentTypes = ['All', 'Outfits', 'Listings']
const fields = ['style', 'category', 'color'] as const

function readFilters(params: URLSearchParams): Filters {
  const filters = { ...allFilters }
  for (const key of fields) filters[key] = params.get(key) || 'All'
  const content = params.get('content')
  if (content && contentTypes.includes(content)) filters.content = content
  const budget = Number(params.get('budget'))
  if (Number.isFinite(budget) && budget > 0) filters.budget = budget
  filters.exploration = params.get('explore') === '1'
  filters.query = params.get('q')?.trim() || ''
  return filters
}

function FilterDialog({
  filters,
  tab,
  apply,
  close,
}: {
  filters: Filters
  tab: string
  apply: (next: Filters) => void
  close: () => void
}) {
  const { state, update, toast } = useStore()
  const [draft, setDraft] = useState(filters)
  const options = {
    style: aesthetics,
    category: [...new Set(state.listings.map((x) => x.category))].sort(),
    color: [...new Set(state.listings.map((x) => x.color))].sort(),
  }
  const count = getFeed(state, tab, draft).length
  return (
    <Modal title="Filter your feed" onClose={close}>
      <form
        className="discovery-filters"
        onSubmit={(e) => {
          e.preventDefault()
          apply(draft)
        }}
      >
        {tab !== 'Available to trade' && (
          <div role="group" aria-label="Content type">
            {contentTypes.map((type) => (
              <button
                type="button"
                key={type}
                aria-pressed={draft.content === type}
                onClick={() => setDraft({ ...draft, content: type })}
              >
                {draft.content === type && <Check size={15} />}
                {type}
              </button>
            ))}
          </div>
        )}
        <div className="filter-fields">
          {fields.map((key) => (
            <Select
              key={key}
              label={
                { style: 'Aesthetic', category: 'Category', color: 'Color' }[
                  key
                ]
              }
              options={['All', ...options[key]]}
              value={draft[key]}
              onChange={(v) => setDraft({ ...draft, [key]: v })}
            />
          ))}
          <label>
            Max price (USD)
            <input
              type="number"
              placeholder="Any price"
              min="0"
              step="0.01"
              value={draft.budget || ''}
              onChange={(e) =>
                setDraft({ ...draft, budget: Number(e.target.value) })
              }
            />
          </label>
        </div>
        {tab === 'For you' && (
          <label className="check-label">
            <input
              type="checkbox"
              checked={draft.exploration}
              onChange={(e) =>
                setDraft({ ...draft, exploration: e.target.checked })
              }
            />
            Explore outside my usual style
          </label>
        )}
        <div className="filter-settings">
          <Link to="/onboarding">
            Tune your Style DNA <ArrowUpRight size={15} />
          </Link>
          {!!state.hidden.length && (
            <button
              type="button"
              onClick={() => {
                update((s) => ({ ...s, hidden: [] }))
                toast('Hidden picks restored.')
              }}
            >
              <RotateCcw size={14} />
              Restore hidden picks ({state.hidden.length})
            </button>
          )}
        </div>
        <div className="filter-footer">
          <button
            type="button"
            className="text-button"
            onClick={() => setDraft({ ...allFilters, query: filters.query })}
          >
            Reset filters
          </button>
          <button className="button" type="submit">
            Show {count} {count === 1 ? 'result' : 'results'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Reserve a whole number of grid rows per card. This keeps ranked and keyboard
// order across the page, and appending another batch leaves earlier cards in place.
function FeedGrid({
  picks,
  large,
  restoreTop,
}: {
  picks: ReturnType<typeof getFeed>
  large: boolean
  restoreTop?: number
}) {
  const grid = useRef<HTMLDivElement>(null)
  const initialScroll = useRef(restoreTop)
  useLayoutEffect(() => {
    const root = grid.current!
    const cards = Array.from(root.children) as HTMLElement[]
    function layout() {
      const gap = parseFloat(getComputedStyle(root).columnGap)
      const rows = cards.map((pin) =>
        Math.ceil(pin.getBoundingClientRect().height + gap),
      )
      cards.forEach((pin, i) => {
        const end = 'span ' + rows[i]
        if (pin.style.gridRowEnd !== end) pin.style.gridRowEnd = end
      })
    }
    layout()
    let frame = 0
    const observer = new ResizeObserver(() => {
      // Changing the page height can introduce a scrollbar and resize all cards.
      // Apply that second layout after the browser has finished measuring.
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        layout()
        if (initialScroll.current !== undefined) {
          window.scrollTo(0, initialScroll.current)
          initialScroll.current = undefined
        }
      })
    })
    for (const card of cards) observer.observe(card)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [picks, large])
  return (
    <div className={'discover-grid' + (large ? ' large' : '')} ref={grid}>
      {picks.map(({ entry, reasons }, i) => (
        <DiscoveryCard
          key={entry.id}
          entry={entry}
          index={i}
          reasons={reasons}
        />
      ))}
    </div>
  )
}

export function Discover() {
  const { state, money } = useStore()
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const [returnTo] = useState(() =>
    lastVisit?.key === location.key ? lastVisit : undefined,
  )
  const [filterOpen, setFilterOpen] = useState(false)
  const [large, setLarge] = useState(returnTo?.large ?? false)
  const tab = feedTabs.find((t) => t === params.get('tab')) || feedTabs[0]
  const limit = Math.max(1, Math.floor(Number(params.get('page')) || 1)) * batch
  // Keep the ranking still under a visitor's pointer when they like or save.
  const [suggest] = useState(() => makeRecommender(state))
  const { filters, filterKey, feed } = useMemo(() => {
    const filters = readFilters(params)
    const filterKey = JSON.stringify([tab, filters])
    const result = getFeed(state, tab, filters, suggest)
    if (returnTo && filterKey === returnTo.filterKey) {
      const index = (id: string) => returnTo.order.get(id) ?? result.length
      result.sort((a, b) => index(a.entry.id) - index(b.entry.id))
    }
    return { filters, filterKey, feed: result }
  }, [state, tab, params, suggest, returnTo])
  const picks = useMemo(() => feed.slice(0, limit), [feed, limit])
  const tags: { key: keyof Filters; label: string }[] = []
  for (const key of ['content', ...fields] as const) {
    if (filters[key] !== 'All') tags.push({ key, label: filters[key] })
  }
  if (filters.budget)
    tags.push({ key: 'budget', label: 'Up to ' + money(filters.budget) })
  if (filters.exploration)
    tags.push({ key: 'exploration', label: 'Outside my usual style' })

  function show(next: Filters, nextTab = tab) {
    const search = new URLSearchParams()
    if (nextTab !== 'For you') search.set('tab', nextTab)
    for (const key of ['content', ...fields] as const) {
      if (
        next[key] !== 'All' &&
        !(key === 'content' && nextTab === 'Available to trade')
      )
        search.set(key, next[key])
    }
    if (next.budget > 0) search.set('budget', String(next.budget))
    if (next.query) search.set('q', next.query)
    if (next.exploration && nextTab === 'For you') search.set('explore', '1')
    setParams(search, { replace: true })
    setFilterOpen(false)
  }
  return (
    <div
      className="discover page"
      onClickCapture={(e) => {
        if (
          e.target instanceof Element &&
          e.target.closest('a') &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          lastVisit = {
            key: location.key,
            top: window.scrollY,
            large,
            filterKey,
            order: new Map(feed.map(({ entry }, i) => [entry.id, i])),
          }
        }
      }}
    >
      <div className="discovery-title">
        {filters.query ? (
          <h1>
            Results for <em>“{filters.query}”</em>
          </h1>
        ) : (
          <h1>
            Find your own <em>form.</em>
          </h1>
        )}
        {filters.query ? (
          <button
            className="clear-search"
            onClick={() => show({ ...filters, query: '' })}
          >
            Clear search <X size={16} />
          </button>
        ) : (
          <Link
            className="dna-invite"
            to={state.style.complete ? '/stylist' : '/onboarding'}
          >
            <span className="dna-stack" aria-hidden="true">
              {[6, 10, 8].map((n) => (
                <img key={n} alt="" src={'/collection/look-' + n + '.webp'} />
              ))}
            </span>
            <span>
              {state.style.complete
                ? 'Build your next fit'
                : 'Find your Style DNA'}
            </span>
            <ArrowUpRight size={17} />
          </Link>
        )}
      </div>
      <div className="discovery-toolbar">
        <div
          className="discovery-tabs"
          role="group"
          aria-label="Discovery feed"
        >
          {feedTabs.map((name) => (
            <button
              key={name}
              aria-pressed={tab === name}
              onClick={(e) => {
                show(filters, name)
                e.currentTarget.scrollIntoView({
                  block: 'nearest',
                  inline: 'nearest',
                })
              }}
            >
              {name === 'For you' && <Sparkles size={15} strokeWidth={1.8} />}
              {name === 'Under $50'
                ? 'Under ' + money(50)
                : name === 'Under $100'
                  ? 'Under ' + money(100)
                  : name}
            </button>
          ))}
        </div>
        <div className="discovery-tools">
          <button
            aria-label="Filters"
            aria-haspopup="dialog"
            className="open-filters"
            onClick={() => setFilterOpen(true)}
          >
            <SlidersHorizontal size={16} />
            <span>Filters</span>
            {tags.length > 0 && <b>{tags.length}</b>}
          </button>
          <button
            className="layout-toggle"
            title={large ? 'Show smaller cards' : 'Show larger cards'}
            aria-label={large ? 'Show smaller cards' : 'Show larger cards'}
            onClick={() => setLarge(!large)}
          >
            {large ? <Grid3X3 size={19} /> : <Grid2X2 size={18} />}
          </button>
        </div>
      </div>
      {tags.length > 0 && (
        <div className="applied-filters">
          {tags.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => show({ ...filters, [key]: allFilters[key] })}
              aria-label={'Remove ' + label}
            >
              {label}
              <X size={14} />
            </button>
          ))}
          {tags.length > 1 && (
            <button
              onClick={() => show({ ...allFilters, query: filters.query })}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
      {filterOpen && (
        <FilterDialog
          filters={filters}
          tab={tab}
          close={() => setFilterOpen(false)}
          apply={show}
        />
      )}
      <span aria-live="polite" className="sr-only">
        {feed.length} results in {tab}. Showing {picks.length}.
      </span>
      {picks.length ? (
        <>
          <FeedGrid
            picks={picks}
            large={large}
            restoreTop={
              returnTo?.key === location.key ? returnTo.top : undefined
            }
          />
          <div className="discovery-end">
            {limit < feed.length ? (
              <button
                className="button secondary"
                onClick={() => {
                  const search = new URLSearchParams(params)
                  search.set('page', String(limit / batch + 1))
                  setParams(search, { replace: true })
                }}
              >
                Show more <ArrowDown size={16} />
              </button>
            ) : (
              <button
                className="text-button"
                onClick={() => window.scrollTo(0, 0)}
              >
                Back to top <ArrowUp size={16} />
              </button>
            )}
          </div>
        </>
      ) : (
        <Empty
          title="No matches here."
          description={
            tab === 'Following'
              ? 'Follow more creators or brands to fill this feed.'
              : 'Try a different search or change your filters.'
          }
        >
          <button
            className="button"
            onClick={() => show(allFilters, 'For you')}
          >
            Explore all inspiration
          </button>
          {tab === 'Following' && (
            <Link className="button secondary" to="/community">
              Find creators
            </Link>
          )}
        </Empty>
      )}
    </div>
  )
}
