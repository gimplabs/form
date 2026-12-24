import { shareLink } from './share'
import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  type Entry,
  href,
  creator,
  isPost,
  makeRecommender,
  title,
} from './feed'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  User,
  EyeOff,
  Flag,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Heart,
  Info,
  MoreHorizontal,
  Repeat2,
  ShieldCheck,
  Sparkles,
  X,
  Share2,
  Plus,
  ImagePlus,
} from 'lucide-react'
import { useStore, uid, readImage } from './store'
import type { Listing, Post } from './data'
import { sellers } from './data'
import { tradeEligible } from './logic'

export function IconButton({
  label,
  children,
  onClick,
  className = '',
}: {
  label: string
  children: ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      className={`icon-button ${className}`}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
export function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string
  children: ReactNode
  onClose: () => void
  wide?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useEffectEvent(onClose)
  useEffect(() => {
    const previous = document.activeElement as HTMLElement
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const dialog = ref.current
    dialog?.focus()
    const handle = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab') {
        const items = Array.from(
          dialog?.querySelectorAll<HTMLElement>(
            'button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea,[tabindex="0"]',
          ) ?? [],
        ).filter((el) => el.getClientRects().length && el.tabIndex >= 0)
        if (!items?.length) return
        const first = items[0],
          last = items[items.length - 1]
        if (
          e.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === dialog)
        ) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', handle)
    return () => {
      document.body.style.overflow = original
      document.removeEventListener('keydown', handle)
      previous?.focus()
    }
  }, [])
  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={`modal ${wide ? 'wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={ref}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={21} />
          </IconButton>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
export function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string
  title: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  )
}
export function Empty({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="empty">
      <Bookmark size={28} strokeWidth={1} />
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  )
}
export function DemoNote({ children }: { children?: ReactNode }) {
  return (
    <p className="demo-note">
      <Info size={14} />
      {children ||
        'Interactive preview · Illustrative content, no real transactions.'}
    </p>
  )
}
export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="badge">
      <ShieldCheck size={12} />
      {children}
    </span>
  )
}
export function Upload({
  onImage,
  label = 'Upload a photo',
  value,
}: {
  onImage: (value: string) => void
  label?: string
  value?: string
}) {
  const { toast } = useStore()
  return (
    <label className={`upload ${value ? 'has-image' : ''}`}>
      {value ? (
        <img src={value} alt="Your uploaded reference" />
      ) : (
        <>
          <ImagePlus size={25} strokeWidth={1.3} />
          <strong>{label}</strong>
          <small>JPG, PNG or WEBP · up to 4 MB</small>
        </>
      )}
      <input
        type="file"
        accept="image/*"
        onChange={async (e) => {
          const file = e.target.files?.[0]
          if (file)
            try {
              onImage(await readImage(file))
            } catch (error) {
              toast((error as Error).message)
            }
        }}
      />
    </label>
  )
}
export function SaveDialog({
  item,
  onClose,
}: {
  item: string
  onClose: () => void
}) {
  const { state, update, toast } = useStore()
  const [name, setName] = useState('')
  const [privacy, setPrivacy] = useState(false)
  function save(boardId: string) {
    const board = state.boards.find((b) => b.id === boardId)
    if (board?.items.includes(item) && state.saved.includes(item)) {
      update((s) => ({
        ...s,
        boards: s.boards.map((b) =>
          b.id === boardId
            ? { ...b, items: b.items.filter((id) => id !== item) }
            : b,
        ),
      }))
      toast('Removed from ' + board.name + '.')
      onClose()
      return
    }
    update((s) => ({
      ...s,
      saved: [...new Set([...s.saved, item])],
      boards: s.boards.map((b) =>
        b.id === boardId
          ? { ...b, items: [...new Set([...b.items, item])] }
          : b,
      ),
    }))
    toast('Saved to ' + board?.name + '.')
    onClose()
  }
  return (
    <Modal title="Save to board" onClose={onClose}>
      <p className="muted">
        {state.saved.includes(item)
          ? 'Select a checked board to remove this save.'
          : 'Choose a collection or create one below.'}
      </p>
      <div className="board-picker">
        {state.boards
          .filter((b) => !b.owner || b.owner === 'me')
          .map((b) => (
            <button
              key={b.id}
              aria-pressed={
                state.saved.includes(item) && b.items.includes(item)
              }
              onClick={() => save(b.id)}
            >
              <span className="board-thumb">
                {(() => {
                  const img = [...state.posts, ...state.listings].find(
                    (e) => e.id === b.items[0],
                  )?.image
                  return img ? <img src={img} alt="" /> : b.name.slice(0, 1)
                })()}
              </span>
              <span>
                <strong>{b.name}</strong>
                <small>
                  {b.items.length} saves · {b.private ? 'Private' : 'Public'}
                </small>
              </span>
              {state.saved.includes(item) && b.items.includes(item) ? (
                <Check size={18} />
              ) : (
                <Plus size={18} />
              )}
            </button>
          ))}
      </div>
      <form
        className="inline-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          update((s) => ({
            ...s,
            saved: [...new Set([...s.saved, item])],
            boards: [
              ...s.boards,
              {
                id: uid('board'),
                name: name.trim(),
                private: privacy,
                items: [item],
              },
            ],
          }))
          toast('Board created and item saved.')
          onClose()
        }}
      >
        <label>
          New board
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Give your inspiration a name"
            required
          />
        </label>
        <label className="check-label">
          <input
            type="checkbox"
            checked={privacy}
            onChange={(e) => setPrivacy(e.target.checked)}
          />{' '}
          Keep this board private
        </label>
        <button className="button" type="submit">
          <Plus size={16} />
          Create & save
        </button>
      </form>
    </Modal>
  )
}
export function ProductCard({ item }: { item: Listing }) {
  const { state, money } = useStore()
  const [save, setSave] = useState(false)
  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/item/${item.id}`} aria-label={`View ${item.name}`}>
          <img src={item.image} alt={item.name} loading="lazy" />
        </Link>
        <IconButton
          label={
            state.saved.includes(item.id) ? 'Manage saved boards' : 'Save item'
          }
          className={`save-circle ${state.saved.includes(item.id) ? 'active' : ''}`}
          onClick={() => setSave(true)}
        >
          <Bookmark
            size={17}
            fill={state.saved.includes(item.id) ? 'currentColor' : 'none'}
          />
        </IconButton>
        {item.sold && <span className="trade-tag">Sold</span>}
        {tradeEligible(item) && (
          <span className="trade-tag">
            <Repeat2 size={11} /> Open to trade
          </span>
        )}
      </div>
      <div className="product-meta">
        <strong>{item.brand}</strong>
        <span>{item.sold ? 'Sold' : money(item.price)}</span>
      </div>
      <Link className="product-name" to={`/item/${item.id}`}>
        {item.name}
      </Link>
      <div className="product-detail">
        <span>
          {item.size} · {item.condition}
        </span>
        {item.verified !== 'Pending review' && (
          <ShieldCheck size={13} aria-label="Simulated photo review" />
        )}
      </div>
      {save && <SaveDialog item={item.id} onClose={() => setSave(false)} />}
    </article>
  )
}
export function FeedCard({ post, index = 0 }: { post: Post; index?: number }) {
  return <DiscoveryCard entry={post} index={index} />
}

export function DiscoveryCard({
  entry,
  index,
  reasons,
}: {
  entry: Entry
  index: number
  reasons?: string[]
}) {
  const { state, update, toggle, toast, money } = useStore()
  const [mode, setMode] = useState<'' | 'save' | 'more' | 'why'>('')
  const post = isPost(entry)
  const author = creator(entry)
  const member = sellers.find((s) => s.id === author)
  const account = member?.handle || state.profile.handle
  const id = entry.id,
    saved = state.saved.includes(id),
    liked = state.likes.includes(id)
  const path = href(entry),
    label = title(entry)
  const crop =
    post && entry.type === 'find'
      ? 'detail'
      : post && ['post-3', 'post-6', 'post-8', 'post-18'].includes(id)
        ? 'portrait'
        : undefined
  const count =
    (post ? entry.likes : Math.round(entry.views * 0.33)) + (liked ? 1 : 0)
  return (
    <article
      className={'pin ' + (post ? 'pin-look' : 'pin-piece')}
      aria-label={label}
    >
      <div className="pin-media">
        <Link
          to={path}
          data-crop={crop}
          className="pin-link"
          aria-label={'View ' + label}
        >
          <img
            alt={label}
            src={entry.image}
            loading={index < 10 ? 'eager' : 'lazy'}
            decoding="async"
          />
          {!post && (
            <span className="pin-ticket">
              <ShoppingBag size={14} strokeWidth={1.8} />
              {entry.sold ? 'Sold' : money(entry.price)}
            </span>
          )}
        </Link>
        <button
          aria-pressed={saved}
          aria-label={saved ? 'Manage saved boards' : 'Save to board'}
          title={saved ? 'Manage saved boards' : 'Save to board'}
          className="pin-save"
          onClick={() => setMode('save')}
        >
          <Bookmark
            size={18}
            strokeWidth={1.8}
            fill={saved ? 'currentColor' : 'none'}
          />
        </button>
        {post && (
          <Link className="pin-remix" to={'/stylist?remix=' + id}>
            <Sparkles size={15} />
            Remix fit
          </Link>
        )}
        <button
          className="pin-more"
          aria-label="More options"
          aria-haspopup="dialog"
          onClick={() => setMode('more')}
        >
          <MoreHorizontal size={18} />
        </button>
      </div>
      <div className="pin-info">
        {post ? (
          <Link className="pin-author" to={'/profile/' + author}>
            <img
              src={
                member?.image || state.profile.image || '/images/street-12.jpg'
              }
              alt=""
            />
            <span>{account}</span>
          </Link>
        ) : (
          <Link className="pin-product" to={path}>
            <strong>{entry.brand}</strong>
            <span>{entry.name}</span>
          </Link>
        )}
        <button
          aria-label={liked ? 'Unlike ' + label : 'Like ' + label}
          aria-pressed={liked}
          className={'pin-heart ' + (liked ? 'liked' : '')}
          onClick={() => toggle('likes', id)}
        >
          <Heart
            size={16}
            strokeWidth={1.7}
            fill={liked ? 'currentColor' : 'none'}
          />
          <span>{count}</span>
        </button>
      </div>
      {mode === 'save' && <SaveDialog item={id} onClose={() => setMode('')} />}
      {mode === 'more' && (
        <Modal title={label} onClose={() => setMode('')}>
          <div className="pin-actions">
            <Link to={path}>
              <ShoppingBag size={18} />
              {post ? 'Shop this look' : 'View listing'}
            </Link>
            <Link to={'/stylist?' + (post ? 'remix=' : 'piece=') + id}>
              <Sparkles size={18} />
              {post ? 'Remix this fit' : 'Style this piece'}
            </Link>
            <Link to={'/profile/' + author}>
              <User size={18} />
              View @{account}
            </Link>
            {post && (
              <button
                onClick={() => {
                  toggle('reposts', id)
                  setMode('')
                  toast(
                    state.reposts.includes(id)
                      ? 'Repost removed.'
                      : 'Added to your reposts.',
                  )
                }}
              >
                <Repeat2 size={18} />
                {state.reposts.includes(id) ? 'Undo repost' : 'Repost outfit'}
              </button>
            )}
            <button
              onClick={() => {
                shareLink(path, toast)
                setMode('')
              }}
            >
              <Share2 size={18} />
              Copy link
            </button>
            <button onClick={() => setMode('why')}>
              <Info size={18} />
              Why am I seeing this?
            </button>
            <button
              onClick={() => {
                toggle('hidden', id)
                setMode('')
                toast(
                  'Hidden from Discover. You can restore hidden picks in Filters.',
                )
              }}
            >
              <EyeOff size={18} />
              Hide from Discover
            </button>
            <button
              onClick={() => {
                update((s) => ({
                  ...s,
                  reports: [
                    ...s.reports,
                    {
                      id: uid('report'),
                      target: id,
                      reason: 'Reported from Discover',
                      status: 'Open',
                    },
                  ],
                }))
                setMode('')
                toast('Sent to the demo moderation queue.')
              }}
            >
              <Flag size={18} />
              Report {post ? 'post' : 'listing'}
            </button>
          </div>
        </Modal>
      )}
      {mode === 'why' && (
        <Modal title="Why am I seeing this?" onClose={() => setMode('')}>
          <div className="why-pick">
            <img src={entry.image} alt={label} />
            <div>
              {(reasons || makeRecommender(state)(entry).reasons).map((r) => (
                <p key={r}>{r}</p>
              ))}
            </div>
          </div>
          <Link
            to="/settings?section=recommendations"
            className="button secondary"
          >
            Manage recommendations <ArrowRight size={15} />
          </Link>
        </Modal>
      )}
    </article>
  )
}

export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: string[]
}) {
  return (
    <label className="select-label">
      {label}
      <span className="select-wrap">
        <select
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown size={15} />
      </span>
    </label>
  )
}
