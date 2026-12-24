import {shareLink} from '../share'
import { useState } from 'react'
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  Check,
  Heart,
  Lock,
  MessageCircle,
  Music2,
  Pencil,
  Plus,
  Repeat2,
  Search,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import {
  DemoNote,
  Empty,
  FeedCard,
  IconButton,
  Modal,
  PageHeading,
  ProductCard,
  SaveDialog,
  Select,
  Upload,
} from '../components'
import { aesthetics, brands, image, outfits, sellers } from '../data'
import type { Post, Listing, Brand } from '../data'
import { uid, useStore } from '../store'
import type { Board, State } from '../store'
import { tradeEligible } from '../logic'
import './social.css'

const brandPath = (name: string) => '/brand/' + encodeURIComponent(name)
const ownBoard = (board: Board) => !board.owner || board.owner === 'me'
const sellerById = (id: string) => sellers.find((s) => s.id === id)
const brandKey = (name: string) => 'brand:' + name
const looksWith = (state: State, post: Post) =>
  post.items ??
  state.savedOutfits.find((o) => o.id === post.id)?.items ??
  outfits.find((o) => o.postId === post.id)?.items ??
  []
const getPiece = (state: State, id: string) =>
  state.listings.find((x) => x.id === id) ??
  state.wardrobe.find((x) => x.id === id)
function outfitBrands(state: State, post: Post) {
  return [
    ...new Set([
      ...(post.brands ?? []),
      ...looksWith(state, post)
        .map((id) => getPiece(state, id)?.brand)
        .filter((name): name is string => !!name),
    ]),
  ]
}
function catalog(state: State): Brand[] {
  const accepted = state.brandRequests
    .filter((x) => x.status === 'Approved')
    .map((x) => ({
      name: x.name,
      country: 'Community submitted',
      aesthetic: 'Independent',
      range: 'Not provided',
      description: x.notes,
      website: x.website,
    }))
  return [...brands, ...accepted]
}
function safeUrl(value?: string) {
  if (!value?.trim()) return ''
  try {
    const url = new URL(value.trim())
    return ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : ''
  } catch {
    return ''
  }
}
function labelKey(name: string) {
  return name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}
function curated(state: State, user: string): Board[] {
  const creator = sellerById(user)
  if (!creator) return []
  const fits = state.posts.filter((p) => p.user === user).map((p) => p.id)
  const listings = state.listings
    .filter((x) => x.seller === user && !x.sold)
    .map((x) => x.id)
  return [
    {
      id: 'curated-' + user,
      owner: user,
      name: creator.name.split(' ')[0] + '’s rotation',
      private: false,
      items: [...fits, ...listings.slice(0, 3)],
    },
    ...state.boards.filter((b) => b.owner === user && !b.private),
  ]
}
function boardCover(state: State, id: string) {
  if (id.startsWith('brand:'))
    return state.listings.find((x) => x.brand === id.slice(6))?.image
  const piece = state.savedOutfits
    .find((o) => o.id === id)
    ?.items.find((key) => getPiece(state, key))
  return (
    state.posts.find((x) => x.id === id)?.image ??
    getPiece(state, piece || id)?.image
  )
}
function BoardCover({
  board,
  shared = false,
}: {
  board: Board
  shared?: boolean
}) {
  const { state } = useStore()
  return (
    <Link
      key={board.id}
      className="board-card"
      to={'/board/' + board.id + (shared ? '?public=1' : '')}
    >
      <div className={'board-cover cover-' + Math.min(board.items.length, 3)}>
        {board.items.slice(0, 3).map((id) => {
          const photo = boardCover(state, id)
          return photo ? (
            <img key={id} src={photo} loading="lazy" alt="" />
          ) : (
            <span className="board-label" key={id}>
              {id.startsWith('brand:') ? id.slice(6) : 'Saved fit'}
            </span>
          )
        })}
        {!board.items.length && <Bookmark size={28} />}
      </div>
      <div>
        <h3>
          {board.name}
          {board.private && <Lock size={13} />}
        </h3>
        <small>
          {board.items.length} {board.items.length === 1 ? 'save' : 'saves'} ·{' '}
          {board.private ? 'Just for you' : 'Public board'}
        </small>
      </div>
    </Link>
  )
}
function BoardEditor({
  board,
  onClose,
}: {
  board?: Board
  onClose: () => void
}) {
  const { update, toast } = useStore()
  const [name, setName] = useState(board?.name ?? '')
  const [privacy, setPrivacy] = useState(board?.private ?? false)
  return (
    <Modal title={board ? 'Edit board' : 'Create a board'} onClose={onClose}>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault()
          const next = {
            id: board?.id || uid('board'),
            name: name.trim(),
            private: privacy,
            items: board?.items ?? [],
          }
          if (!next.name) {
            toast('Choose a name for your board.')
            return
          }
          update((s) => ({
            ...s,
            boards: board
              ? s.boards.map((b) => (b.id === board.id ? { ...b, ...next } : b))
              : [next, ...s.boards],
          }))
          onClose()
          toast(board ? 'Board updated.' : 'Your new board is ready.')
        }}
      >
        <label>
          Board name
          <input
            required
            maxLength={64}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Summer layers"
          />
        </label>
        <label className="check-label">
          <input
            type="checkbox"
            checked={privacy}
            onChange={(e) => setPrivacy(e.target.checked)}
          />
          {board ? 'Private board' : 'Keep this board private'}
        </label>
        <p className="small muted">
          {privacy
            ? 'Only visible in your personal collection.'
            : 'This board appears on your public profile preview.'}
        </p>
        <button className="button">
          {board ? 'Save changes' : 'Create board'}
          <Check size={16} />
        </button>
      </form>
    </Modal>
  )
}
export function Boards() {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const [view, setView] = useState('All boards')
  const mine = state.boards.filter(ownBoard)
  const boards = mine.filter(
    (board) =>
      view === 'All boards' ||
      (view === 'Private' ? board.private : !board.private),
  )
  return (
    <div className="page social-page">
      <PageHeading
        eyebrow="SAVED"
        title="Your boards"
        description="Collect outfits, labels and pieces to try together."
      >
        <button className="button" onClick={() => setOpen(true)}>
          <Plus size={16} />
          Create a board
        </button>
      </PageHeading>
      <div className="tab-links">
        {['All boards', 'Public', 'Private'].map((t) => (
          <button
            key={t}
            aria-pressed={t === view}
            className={t === view ? 'active' : ''}
            onClick={() => setView(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {boards.length ? (
        <div className="boards-grid">
          {boards.map((board) => (
            <BoardCover key={board.id} board={board} />
          ))}
        </div>
      ) : (
        <Empty
          title="No boards here yet"
          description="Create a board or change an existing board’s visibility in Edit board."
        >
          <button className="button" onClick={() => setOpen(true)}>
            New board
          </button>
        </Empty>
      )}
      {open && (
        <BoardEditor
          onClose={() => {
            setOpen(false)
            setView('All boards')
          }}
        />
      )}
    </div>
  )
}
function BoardEntry({ itemId, index }: { itemId: string; index: number }) {
  const { state, money } = useStore()
  const post = state.posts.find((p) => p.id === itemId)
  const listing = state.listings.find((x) => x.id === itemId)
  const outfit = state.savedOutfits.find((x) => x.id === itemId)
  if (post) return <FeedCard post={post} index={index} />
  if (listing) return <ProductCard item={listing} />
  if (outfit)
    return (
      <div className="saved-fit-card">
        <div className="saved-fit-images">
          {outfit.items.map((id) => {
            const p = getPiece(state, id)
            return p ? <img key={id} src={p.image} alt={p.name} /> : null
          })}
        </div>
        <h3>{outfit.name}</h3>
        <p>
          {outfit.items.length} pieces · {money(outfit.total)}
        </p>
        <Link to={'/stylist?fit=' + encodeURIComponent(outfit.id)}>
          Open saved fit
          <ArrowRight size={14} />
        </Link>
      </div>
    )
  if (itemId.startsWith('brand:')) {
    const name = itemId.slice(6)
    const label = catalog(state).find((b) => b.name === name)
    if (label) return <BrandCard brand={label} index={index} />
  }
  return <p className="small muted">This saved item is no longer available.</p>
}
export function BoardDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { state, update, toast } = useStore()
  const [edit, setEdit] = useState(false)
  const board =
    state.boards.find((b) => b.id === id) ??
    curated(state, id?.replace(/^curated-/, '') ?? '').find((b) => b.id === id)
  const owner = board?.owner && sellerById(board.owner)
  const readOnly = !!board && (!ownBoard(board) || params.get('public') === '1')
  if (!board || (readOnly && board.private))
    return (
      <div className="page">
        <Empty
          title="This board is unavailable"
          description="The board may be private or stored in another browser."
        >
          <Link className="button secondary" to="/boards">
            Your boards
          </Link>
        </Empty>
      </div>
    )
  const items = board.items
  function move(index: number, by: number) {
    const ordered = [...items]
    const to = index + by
    if (readOnly || to < 0 || to >= ordered.length) return
    ;[ordered[index], ordered[to]] = [ordered[to], ordered[index]]
    update((s) => ({
      ...s,
      boards: s.boards.map((b) => (b.id === id ? { ...b, items: ordered } : b)),
    }))
    toast('Moved to position ' + (to + 1) + ' of ' + ordered.length + '.')
  }
  function remove(item: string) {
    if (readOnly) return
    update((s) => {
      const boards = s.boards.map((b) =>
        b.id === id ? { ...b, items: b.items.filter((x) => x !== item) } : b,
      )
      return {
        ...s,
        boards,
        saved: boards.some((b) => ownBoard(b) && b.items.includes(item))
          ? s.saved
          : s.saved.filter((x) => x !== item),
      }
    })
    toast('Removed from this board.')
  }
  const firstPost = items.find((key) => state.posts.some((p) => p.id === key))
  const firstListing = items.find((key) =>
    state.listings.some((x) => x.id === key),
  )
  const brandPiece = state.listings.find(
    (x) => items.includes(brandKey(x.brand)) && !x.sold,
  )
  const fit = firstPost
    ? 'remix=' + firstPost
    : firstListing
      ? 'piece=' + firstListing
      : brandPiece
        ? 'piece=' + brandPiece.id
        : 'board=' + board.id
  const backTo = readOnly
    ? '/profile/' + (owner ? owner.id : 'me?public=1')
    : '/boards'
  return (
    <div className="page social-page">
      <Link className="back-link" to={backTo}>
        <ArrowLeft size={15} />
        {readOnly
          ? '@' + (owner ? owner.handle : state.profile.handle)
          : 'Your boards'}
      </Link>
      <PageHeading
        eyebrow={board.private ? 'PRIVATE BOARD' : 'PUBLIC BOARD'}
        title={board.name}
        description={
          items.length +
          ' saved ' +
          (items.length === 1 ? 'idea' : 'ideas') +
          ' · @' +
          (owner ? owner.handle : state.profile.handle)
        }
      >
        {!readOnly && (
          <IconButton label="Edit board" onClick={() => setEdit(true)}>
            <Pencil size={19} />
          </IconButton>
        )}
        {!board.private && (
          <button
            className="button secondary"
            onClick={() => shareLink('/board/' + id + '?public=1', toast)}
          >
            <Share2 size={16} />
            Share board
          </button>
        )}
        {!!items.length && (
          <Link
            className="button"
            to={
              '/stylist?' +
              (owner || (!firstPost && !firstListing)
                ? fit
                : 'board=' + board.id)
            }
          >
            <Sparkles size={16} />
            Make a fit from this
          </Link>
        )}
      </PageHeading>
      {items.length ? (
        <div className="masonry board-masonry">
          {items.map((itemId, i) => (
            <div className="board-entry" key={itemId}>
              <BoardEntry itemId={itemId} index={i} />
              {!readOnly && (
                <div className="board-entry-actions">
                  <button
                    className="icon-button"
                    aria-label="Move saved item up"
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label="Move saved item down"
                    disabled={i === items.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    className="text-button"
                    onClick={() => remove(itemId)}
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title="Nothing saved here yet"
          description="Discover outfits and pieces to bring this board to life."
        >
          <Link className="button" to="/">
            Explore Discover
          </Link>
        </Empty>
      )}
      {edit && <BoardEditor board={board} onClose={() => setEdit(false)} />}
    </div>
  )
}

function PostComposer({ onClose }: { onClose: () => void }) {
  const { state, update, money, toast } = useStore()
  const navigate = useNavigate()
  const [photo, setPhoto] = useState('')
  const [title, setTitle] = useState('')
  const [aesthetic, setAesthetic] = useState('Workwear')
  const [pieces, setPieces] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [kind, setKind] = useState('Pieces')
  const q = search.trim().toLowerCase()
  const options = state.listings.filter(
    (x) =>
      !x.sold &&
      !pieces.includes(x.id) &&
      (x.name + ' ' + x.brand + ' ' + x.category).toLowerCase().includes(q),
  )
  const labels = catalog(state).filter(
    (b) => !tags.includes(b.name) && b.name.toLowerCase().includes(q),
  )
  const selected = state.listings.filter((x) => pieces.includes(x.id))
  const total = selected.reduce((sum, p) => sum + p.price, 0)
  function add(id: string) {
    if (kind === 'Pieces') setPieces([...pieces, id])
    else setTags([...tags, id])
    setSearch('')
  }
  return (
    <Modal title="Share your fit" onClose={onClose} wide>
      <form
        className="social-compose"
        onSubmit={(e) => {
          e.preventDefault()
          if (!photo) {
            toast('Choose an outfit photo to continue.')
            return
          }
          if (!title.trim()) {
            toast('Add a short caption.')
            return
          }
          const post: Post = {
            id: uid('post'),
            title: title.trim(),
            image: photo,
            aesthetic,
            user: 'me',
            likes: 0,
            type: 'outfit',
            price: total,
            items: pieces,
            brands: tags,
          }
          update((s) => ({ ...s, posts: [post, ...s.posts] }))
          toast('Your outfit is published in this preview.')
          onClose()
          navigate('/post/' + post.id)
        }}
      >
        <div>
          <Upload
            value={photo}
            onImage={setPhoto}
            label="Share an outfit photograph"
          />
          <DemoNote>
            Use an image you have permission to share. Posts stay in this
            browser.
          </DemoNote>
        </div>
        <div className="form-stack">
          <label>
            A few words about your fit
            <input
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What did you wear today?"
            />
          </label>
          <Select
            label="Aesthetic"
            value={aesthetic}
            onChange={setAesthetic}
            options={aesthetics}
          />
          <div className="post-picker">
            <div className="tab-links">
              {['Pieces', 'Brands'].map((t) => (
                <button
                  type="button"
                  key={t}
                  aria-pressed={t === kind}
                  className={t === kind ? 'active' : ''}
                  onClick={() => {
                    setKind(t)
                    setSearch('')
                  }}
                >
                  {t}
                </button>
              ))}
            </div>
            <label>
              Tag pieces & brands
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  kind === 'Pieces'
                    ? 'Search the sample marketplace'
                    : 'Search the brand directory'
                }
              />
            </label>
            <div className="post-options">
              {kind === 'Pieces'
                ? options.map((x) => (
                    <button type="button" key={x.id} onClick={() => add(x.id)}>
                      <img loading="lazy" src={x.image} alt="" />
                      <span>
                        {x.name}
                        <small>
                          {x.brand} · {money(x.price)}
                        </small>
                      </span>
                      <Plus size={15} />
                    </button>
                  ))
                : labels.map((b) => (
                    <button
                      type="button"
                      key={b.name}
                      onClick={() => add(b.name)}
                    >
                      <span>{b.name}</span>
                      <Plus size={15} />
                    </button>
                  ))}
              {!(kind === 'Pieces' ? options : labels).length && (
                <p className="small muted">
                  No further matches. Try another search.
                </p>
              )}
            </div>
            <div className="tag-row">
              {selected.map((x) => (
                <button
                  type="button"
                  className="chip"
                  aria-label={'Untag ' + x.name}
                  key={x.id}
                  onClick={() => setPieces(pieces.filter((id) => id !== x.id))}
                >
                  {x.name}
                  <X size={13} />
                </button>
              ))}
              {tags.map((name) => (
                <button
                  type="button"
                  className="chip"
                  aria-label={'Untag ' + name}
                  key={name}
                  onClick={() => setTags(tags.filter((x) => x !== name))}
                >
                  {name}
                  <X size={13} />
                </button>
              ))}
            </div>
            {!!selected.length && (
              <p className="small muted">Tagged pieces · {money(total)}</p>
            )}
          </div>
          <button className="button">
            Publish local post
            <ArrowRight size={15} />
          </button>
        </div>
      </form>
    </Modal>
  )
}
function PeopleStrip() {
  const { state, toggle } = useStore()
  return (
    <div className="creator-strip">
      <span className="eyebrow">CREATORS</span>
      {sellers.map((s) => (
        <div key={s.id}>
          <Link to={'/profile/' + s.id}>
            <img src={s.image} alt="" />
            <span>
              <strong>{s.name}</strong>
              <small>@{s.handle}</small>
            </span>
          </Link>
          <button
            className={
              'follow-mini ' +
              (state.following.includes(s.id) ? 'following' : '')
            }
            onClick={() => toggle('following', s.id)}
            aria-label={
              (state.following.includes(s.id) ? 'Unfollow ' : 'Follow ') +
              s.name
            }
          >
            {state.following.includes(s.id) ? (
              <Check size={14} />
            ) : (
              <Plus size={14} />
            )}
          </button>
        </div>
      ))}
    </div>
  )
}
export function Community() {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('The community')
  const posts = state.posts.filter((p) =>
    tab === 'Following'
      ? state.following.includes(p.user)
      : tab === 'Your reposts'
        ? state.reposts.includes(p.id)
        : !state.hidden.includes(p.id),
  )
  return (
    <div className="page social-page">
      <PageHeading
        eyebrow="COMMUNITY"
        title="Worn your way"
        description="See how people style the pieces you love."
      >
        <Link className="button secondary" to="/brands">
          Explore brands
          <ArrowUpRight size={15} />
        </Link>
        <button className="button" onClick={() => setOpen(true)}>
          <Plus size={16} />
          Share your fit
        </button>
      </PageHeading>
      <PeopleStrip />
      <div className="tab-links">
        {['The community', 'Following', 'Your reposts'].map((t) => (
          <button
            aria-pressed={tab === t}
            key={t}
            className={tab === t ? 'active' : ''}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {posts.length ? (
        <div className="masonry">
          {posts.map((p, i) => (
            <FeedCard key={p.id} post={p} index={i} />
          ))}
        </div>
      ) : (
        <Empty
          title={
            tab === 'Your reposts' ? 'No reposts yet' : 'No recent outfits'
          }
          description={
            tab === 'Your reposts'
              ? 'Open an outfit and choose Repost to add it here.'
              : 'Follow a creator to see their outfits here.'
          }
        >
          <button
            className="button secondary"
            onClick={() => setTab('The community')}
          >
            Browse community
          </button>
        </Empty>
      )}
      {open && <PostComposer onClose={() => setOpen(false)} />}
    </div>
  )
}

function ShopList({ post }: { post: Post }) {
  const { state, money } = useStore()
  const keys = [...new Set(looksWith(state, post))]
  const pieces = keys.map((id) => getPiece(state, id)).filter((x) => !!x)
  const alternatives = state.listings.filter(
    (p) => !p.sold && p.aesthetic === post.aesthetic,
  )
  const shown = pieces.length ? pieces : alternatives.slice(0, 3)
  const available = shown.filter((x): x is Listing => 'price' in x && !x.sold)
  const cost = available.reduce((sum, p) => sum + p.price, 0)
  const showAlternatives = !pieces.length || post.user !== 'me'
  return (
    <section id="shop-look" tabIndex={-1} className="shop-section">
      <div className="section-heading">
        <h2>{showAlternatives ? 'Similar pieces' : 'Tagged pieces'}</h2>
        {!!available.length && <strong>{money(cost)} total</strong>}
      </div>
      {shown.length ? (
        <div className="outfit-shop-list">
          {shown.map((p) => {
            const listed = 'price' in p
            return (
              <Link to={listed ? '/item/' + p.id : '/wardrobe'} key={p.id}>
                <img src={p.image} alt="" />
                <span>
                  <strong>{p.brand}</strong>
                  <small>
                    {p.name} · {p.size}
                  </small>
                </span>
                <b>
                  {listed ? (p.sold ? 'Sold' : money(p.price)) : 'In wardrobe'}
                </b>
                <ArrowUpRight size={15} />
              </Link>
            )
          })}
        </div>
      ) : (
        <Link className="text-button" to="/marketplace">
          Browse secondhand pieces
          <ArrowRight size={16} />
        </Link>
      )}
      <DemoNote>
        {showAlternatives
          ? 'The sample listings suggest ways to recreate this look.'
          : 'These demo prices cover the available listings only.'}{' '}
        Shipping and tax are excluded.
      </DemoNote>
    </section>
  )
}

export function PostDetail() {
  const { id } = useParams()
  const { state, update, toggle, toast, money } = useStore()
  const post = state.posts.find((p) => p.id === id)
  const [save, setSave] = useState(false)
  const [comment, setComment] = useState('')
  if (!post)
    return (
      <div className="page">
        <Empty
          title="Outfit unavailable"
          description="This post may belong to a different browser."
        >
          <Link to="/">Back to Discover</Link>
        </Empty>
      </div>
    )
  const author = sellerById(post.user) ?? state.profile
  const original = state.posts.find((x) => x.id === post.remixOf)
  const liked = state.likes.includes(post.id)
  const following = state.following.includes(post.user)
  const reposted = state.reposts.includes(post.id)
  const labels = outfitBrands(state, post)
  const availableLabels = labels.filter((name) =>
    catalog(state).some((b) => b.name === name),
  )
  const fit = state.savedOutfits.find((o) => o.id === post.id)
  const comments = state.comments[post.id] ?? []
  const score = (p: Post) =>
    Number(post.aesthetic === p.aesthetic) * 4 +
    Number(p.user === post.user) +
    outfitBrands(state, p).filter((b) => labels.includes(b)).length * 2
  const related = state.posts
    .filter((x) => x.id !== id && !state.hidden.includes(x.id))
    .sort((a, b) => score(b) - score(a) || b.likes - a.likes)
    .slice(0, 5)
  return (
    <div className="page social-page">
      <Link className="back-link" to="/">
        <ArrowLeft size={15} />
        Back to discovery
      </Link>
      <div className="post-detail">
        <div className="post-main-photo">
          <img src={post.image} alt={post.title} />
        </div>
        <div className="post-content">
          <div className="eyebrow">
            {post.aesthetic.toUpperCase()} ·{' '}
            {post.type === 'find' ? 'THRIFT FIND' : 'OUTFIT'}
          </div>
          <h1>{post.title}</h1>
          <div className="creator-line">
            <Link to={'/profile/' + post.user}>
              <img src={author.image || image('street-12')} alt="" />
              <span>
                <strong>{author.name}</strong>
                <small>@{author.handle}</small>
              </span>
            </Link>
            {post.user !== 'me' && (
              <button
                className="button secondary compact"
                aria-pressed={following}
                onClick={() => toggle('following', post.user)}
              >
                {following ? 'Following' : 'Follow'}
                {following ? <Check size={13} /> : <Plus size={13} />}
              </button>
            )}
          </div>
          {original && (
            <Link to={'/post/' + original.id} className="remix-credit">
              <Repeat2 size={16} />
              Remixed from @
              {sellerById(original.user)?.handle ?? state.profile.handle} ·{' '}
              {original.title}
              <ArrowUpRight size={15} />
            </Link>
          )}
          {(post.price > 0 || fit) && (
            <div className="look-price">
              <span>
                {post.user === 'me'
                  ? 'Estimated outfit cost'
                  : 'Original look · sample estimate'}
              </span>
              <strong>{money(fit?.total ?? post.price)}</strong>
            </div>
          )}
          <div className="social-actions">
            <button
              className={liked ? 'liked' : ''}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike outfit' : 'Like outfit'}
              onClick={() => toggle('likes', post.id)}
            >
              <Heart size={19} fill={liked ? 'currentColor' : 'none'} />
              {post.likes + Number(liked)}
            </button>
            <button
              aria-pressed={reposted}
              onClick={() => {
                toggle('reposts', post.id)
                toast(reposted ? 'Repost removed.' : 'Added to your reposts.')
              }}
            >
              <Repeat2 size={19} />
              {reposted ? 'Reposted' : 'Repost'}
            </button>
            <IconButton
              label="Share this outfit"
              onClick={() => shareLink('/post/' + post.id, toast)}
            >
              <Share2 size={19} />
            </IconButton>
            <button onClick={() => setSave(true)}>
              <Bookmark
                size={19}
                fill={state.saved.includes(post.id) ? 'currentColor' : 'none'}
              />
              Save
            </button>
          </div>
          <div className="post-primary-actions">
            <Link to={'/stylist?remix=' + post.id} className="button">
              <Sparkles size={16} />
              Remix this fit
            </Link>
            <button
              className="button secondary"
              onClick={() => {
                const section = document.getElementById('shop-look')
                section?.focus({ preventScroll: true })
                section?.scrollIntoView({ block: 'center' })
              }}
            >
              <ShoppingBag size={16} />
              Shop this look
            </button>
          </div>
          {fit && (
            <Link className="text-button" to={'/stylist?fit=' + fit.id}>
              Open original canvas
              <ArrowRight size={15} />
            </Link>
          )}
          {!!availableLabels.length && (
            <div className="tag-row post-tag-row" aria-label="Featured brands">
              {availableLabels.map((name) => (
                <Link className="chip" key={name} to={brandPath(name)}>
                  {name}
                  <ArrowUpRight size={13} />
                </Link>
              ))}
            </div>
          )}
          <ShopList post={post} />
          <div className="comments">
            <h3>
              Comments{comments.length ? ' (' + comments.length + ')' : ''}
            </h3>
            {!comments.length && (
              <p className="small muted">Be the first to comment.</p>
            )}
            {comments.map((c, i) => (
              <p className="comment" key={i}>
                <strong>@{c.author}</strong>
                {c.text}
              </p>
            ))}
            <form
              className="comment-form"
              onSubmit={(e) => {
                e.preventDefault()
                const message = comment.trim()
                if (!message) return
                if (
                  /[\w.+-]+@[\w.-]+\.\w{2,}|(?:\d[\s()-]*){9,}/i.test(message)
                ) {
                  toast(
                    'Keep phone numbers and email addresses out of public comments.',
                  )
                  return
                }
                update((s) => ({
                  ...s,
                  comments: {
                    ...s.comments,
                    [post.id]: [
                      ...(s.comments[post.id] || []),
                      { author: s.profile.handle, text: message },
                    ],
                  },
                }))
                setComment('')
              }}
            >
              <input
                required
                maxLength={500}
                aria-label="Write a comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment"
              />
              <button aria-label="Post comment">
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="section-heading">
        <h2>Related outfits</h2>
        <Link to="/community">
          Community
          <ArrowRight size={15} />
        </Link>
      </div>
      <div className="masonry">
        {related.map((p, i) => (
          <FeedCard key={p.id} post={p} index={i} />
        ))}
      </div>
      {save && <SaveDialog item={post.id} onClose={() => setSave(false)} />}
    </div>
  )
}

function ProfileEditor({ onClose }: { onClose: () => void }) {
  const { state, update, toast } = useStore()
  const [form, setForm] = useState(state.profile)
  const [favorites, setFavorites] = useState(state.style.brands)
  const [error, setError] = useState('')
  return (
    <Modal title="Edit profile" wide onClose={onClose}>
      <form
        className="social-compose"
        onSubmit={(e) => {
          e.preventDefault()
          if (!form.name.trim()) {
            setError('Enter your name.')
            return
          }
          if (
            sellers.some(
              (s) => s.handle.toLowerCase() === form.handle.toLowerCase(),
            )
          ) {
            setError('That username is already in use.')
            return
          }
          if ([form.music, form.social].some((v) => v?.trim() && !safeUrl(v))) {
            setError('Use a full http or https link.')
            return
          }
          update((s) => ({
            ...s,
            profile: { ...form, name: form.name.trim() },
            style: { ...s.style, brands: favorites },
          }))
          onClose()
          toast('Profile updated.')
        }}
      >
        <div className="profile-uploads">
          {(['image', 'cover'] as const).map((field) => (
            <div key={field}>
              <strong>
                {field === 'image' ? 'Profile photo' : 'Cover photo'}
              </strong>
              <Upload
                value={form[field]}
                onImage={(v) => setForm((prev) => ({ ...prev, [field]: v }))}
                label={
                  field === 'image'
                    ? 'Upload a profile photo'
                    : 'Choose a cover photograph'
                }
              />
              {form[field] && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => setForm({ ...form, [field]: '' })}
                >
                  <Trash2 size={14} />
                  Use default
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="form-stack">
          <div className="form-grid">
            <label>
              Name
              <input
                required
                maxLength={48}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              Username
              <input
                required
                maxLength={32}
                pattern="[a-zA-Z0-9_.]{2,32}"
                title="Use 2–32 letters, numbers, dots and underscores."
                value={form.handle}
                onChange={(e) => setForm({ ...form, handle: e.target.value })}
              />
            </label>
          </div>
          <label>
            Bio
            <textarea
              rows={2}
              maxLength={230}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </label>
          <label>
            Personal aesthetic
            <input
              maxLength={48}
              list="profile-styles"
              placeholder={state.style.aesthetics[0] || 'Vintage and workwear'}
              value={form.aesthetic ?? ''}
              onChange={(e) => setForm({ ...form, aesthetic: e.target.value })}
            />
          </label>
          <datalist id="profile-styles">
            {aesthetics.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
          <details className="profile-favorites">
            <summary>
              Favorite brands ({favorites.length})<Plus size={15} />
            </summary>
            <div className="tag-row">
              {catalog(state).map((b) => (
                <button
                  type="button"
                  className={
                    'chip ' + (favorites.includes(b.name) ? 'active' : '')
                  }
                  key={b.name}
                  aria-pressed={favorites.includes(b.name)}
                  onClick={() =>
                    setFavorites(
                      favorites.includes(b.name)
                        ? favorites.filter((x) => x !== b.name)
                        : [...favorites, b.name],
                    )
                  }
                >
                  {b.name}
                </button>
              ))}
            </div>
          </details>
          <label>
            Social profile link (optional)
            <input
              type="url"
              value={form.social ?? ''}
              onChange={(e) => setForm({ ...form, social: e.target.value })}
              placeholder="https://"
            />
          </label>
          <label>
            External music link (optional)
            <input
              type="url"
              value={form.music}
              onChange={(e) => setForm({ ...form, music: e.target.value })}
              placeholder="https://open.spotify.com/track/…"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="button">
            Save profile
            <Check size={15} />
          </button>
        </div>
      </form>
    </Modal>
  )
}
function transactionReviews(state: State, id: string) {
  const result = []
  for (const trade of state.trades) {
    if (trade.step !== 6) continue
    const seller = state.listings.find((x) => x.id === trade.wanting)?.seller
    if (id === 'me' && trade.otherReview)
      result.push({
        ...trade.otherReview,
        author: sellerById(seller ?? '')?.handle ?? 'trader',
      })
    if (id !== 'me' && seller === id && trade.review)
      result.push({ ...trade.review, author: state.profile.handle })
  }
  return result
}
function Reviews({ id }: { id: string }) {
  const { state } = useStore()
  const seller = sellerById(id)
  const sample = seller
    ? [
        {
          rating: 5,
          condition: 5,
          shipping: 5,
          communication: 5,
          comment:
            'The measurements were spot on, and the jacket arrived carefully packed.',
        },
        {
          rating: 3,
          condition: 4,
          shipping: 2,
          communication: 3,
          comment:
            'The piece arrived in good condition. Shipping took longer than expected.',
        },
        {
          rating: 2,
          condition: 2,
          shipping: 3,
          communication: 2,
          comment:
            'There was more wear on the cuffs than I expected. My return was approved.',
        },
      ].map((r, i) => ({
        ...r,
        author: sellers.filter((s) => s.id !== id)[i].handle,
      }))
    : []
  const reviews = [...transactionReviews(state, id), ...sample]
  if (!reviews.length)
    return (
      <Empty
        title="No reviews yet"
        description="After a completed trade, your partner’s review will appear here."
      >
        <Link className="button secondary" to="/trades">
          View trades
        </Link>
      </Empty>
    )
  return (
    <section className="review-list">
      {reviews.map((r, i) => (
        <article className="review-card" key={i}>
          <div>
            <span aria-label={r.rating + ' out of 5 stars'}>
              {Array.from({ length: 5 }, (_, j) => (
                <Star
                  key={j}
                  size={14}
                  fill={j < r.rating ? 'currentColor' : 'none'}
                />
              ))}
            </span>
            <strong>@{r.author}</strong>
            <span className="badge">
              <Check size={12} />
              Completed transaction · demo
            </span>
          </div>
          <p>{r.comment}</p>
          <small>
            Condition {r.condition}/5 · Communication {r.communication}/5 ·
            Shipping {r.shipping}/5
          </small>
        </article>
      ))}
      <DemoNote>
        Demo reviews include completed exchanges and sample transactions.
      </DemoNote>
    </section>
  )
}
export function Profile() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const { state, toggle, toast } = useStore()
  const [tab, setTab] = useState('Outfits')
  const [edit, setEdit] = useState(false)
  const self = !id || id === 'me'
  const preview = self && params.get('public') === '1'
  const seller = self ? undefined : sellerById(id)
  if (!self && !seller)
    return (
      <div className="page">
        <Empty
          title="Profile unavailable"
          description="Browse other creators in the community."
        >
          <Link className="button secondary" to="/community">
            Find creators
          </Link>
        </Empty>
      </div>
    )
  const person = seller ?? state.profile
  const key = seller?.id ?? 'me'
  const profilePosts = state.posts.filter((p) => p.user === key)
  const mine = state.listings.filter(
    (x) => !x.sold && (self ? x.owned || x.seller === 'me' : x.seller === id),
  )
  const active = mine.filter((x) => tab !== 'Trade closet' || tradeEligible(x))
  const collections = self
    ? state.boards.filter((b) => ownBoard(b) && (!preview || !b.private))
    : curated(state, key)
  const following = state.following.includes(key)
  const look =
    seller?.aesthetic || state.profile.aesthetic || state.style.aesthetics[0]
  const favorites = [
    ...new Set(self ? state.style.brands : mine.map((p) => p.brand)),
  ]
    .filter((b) => catalog(state).some((x) => x.name === b))
    .slice(0, 6)
  const music = self ? safeUrl(state.profile.music) : ''
  const social = self ? safeUrl(state.profile.social) : ''
  const newRatings = transactionReviews(state, key)
  const sales = seller?.sales ?? 0
  const rating =
    sales + newRatings.length
      ? (
          ((seller?.rating ?? 0) * sales +
            newRatings.reduce((n, r) => n + r.rating, 0)) /
          (sales + newRatings.length)
        ).toFixed(1)
      : 'New here'
  return (
    <div className="page social-page">
      <div className="profile-cover">
        <img
          src={
            (self ? state.profile.cover : profilePosts[0]?.image) ||
            image('street-8')
          }
          alt=""
        />
      </div>
      <section className="profile-intro">
        <img
          className="profile-photo"
          src={person.image || image('street-12')}
          alt={person.name}
        />
        <div className="profile-text">
          <div className="eyebrow">
            @{person.handle}
            {seller && ' · ' + seller.location}
          </div>
          <h1>{person.name}</h1>
          <p>{person.bio}</p>
          <div className="profile-stats">
            <strong>
              {self ? state.following.length : sales * 3} <span>following</span>
            </strong>
            <strong>
              {self ? 12 : sales * 17 + Number(following)}{' '}
              <span>followers</span>
            </strong>
            <button onClick={() => setTab('Reviews')}>
              <strong>
                <Star size={14} />
                {rating} <span>demo rating</span>
              </strong>
            </button>
          </div>
          <div className="tag-row">
            {look && <span className="chip">{look}</span>}
            {favorites.map((b) => (
              <Link className="chip" key={b} to={brandPath(b)}>
                {b}
                <ArrowUpRight size={12} />
              </Link>
            ))}
          </div>
          {(music || social) && (
            <div className="social-links">
              {music && (
                <a href={music} target="_blank" rel="noreferrer">
                  <Music2 size={15} />
                  Featured music
                  <ArrowUpRight size={12} />
                </a>
              )}
              {social && (
                <a href={social} target="_blank" rel="noreferrer">
                  {new URL(social).hostname}
                  <ArrowUpRight size={12} />
                </a>
              )}
            </div>
          )}
        </div>
        <div className="profile-actions">
          {self ? (
            preview ? (
              <Link className="button secondary" to="/profile">
                Exit public view
              </Link>
            ) : (
              <>
                <button
                  className="button secondary"
                  onClick={() => setEdit(true)}
                >
                  <Pencil size={15} />
                  Edit profile
                </button>
                <Link className="button" to="/sell">
                  Sell a piece
                  <Plus size={15} />
                </Link>
                <Link className="text-button" to="/profile/me?public=1">
                  View public profile
                  <ArrowUpRight size={14} />
                </Link>
              </>
            )
          ) : (
            <>
              <button
                className="button"
                aria-pressed={following}
                onClick={() => toggle('following', key)}
              >
                {following ? 'Following' : 'Follow'}
                {following ? <Check size={15} /> : <Plus size={15} />}
              </button>
              <Link className="button secondary" to={'/messages?seller=' + key}>
                <MessageCircle size={15} />
                Message
              </Link>
            </>
          )}
          <button
            className="text-button"
            onClick={() =>
              shareLink('/profile/' + key + (self ? '?public=1' : ''), toast)
            }
          >
            <Share2 size={14} />
            Share profile
          </button>
        </div>
      </section>
      <div className="tab-links">
        {['Outfits', 'Listings', 'Trade closet', 'Collections', 'Reviews'].map(
          (t) => (
            <button
              aria-pressed={tab === t}
              className={tab === t ? 'active' : ''}
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>
          ),
        )}
      </div>
      {tab === 'Outfits' &&
        (profilePosts.length ? (
          <div className="masonry">
            {profilePosts.map((p, i) => (
              <FeedCard post={p} key={p.id} index={i} />
            ))}
          </div>
        ) : (
          <Empty
            title="No outfits posted yet"
            description="Share a photo or publish a look from the stylist."
          >
            <Link className="button" to="/community">
              Explore community
            </Link>
          </Empty>
        ))}
      {(tab === 'Listings' || tab === 'Trade closet') &&
        (active.length ? (
          <div className="product-grid five">
            {active.map((x) => (
              <ProductCard key={x.id} item={x} />
            ))}
          </div>
        ) : (
          <Empty
            title={
              tab === 'Listings'
                ? 'No active listings'
                : 'No trade pieces available'
            }
            description={
              tab === 'Listings'
                ? 'New pieces will appear here when listed.'
                : 'Trade pieces need to meet the verification requirements.'
            }
          >
            <Link
              className="button secondary"
              to={self && !preview ? '/seller' : '/marketplace'}
            >
              {self && !preview ? 'Seller studio' : 'Explore marketplace'}
            </Link>
          </Empty>
        ))}
      {tab === 'Collections' &&
        (collections.length ? (
          <div className="boards-grid">
            {collections.map((b) => (
              <BoardCover board={b} shared={preview} key={b.id} />
            ))}
          </div>
        ) : (
          <Empty
            title="No public boards"
            description="This profile hasn’t shared any collections yet."
          />
        ))}
      {tab === 'Reviews' && <Reviews id={key} />}
      {edit && self && !preview && (
        <ProfileEditor onClose={() => setEdit(false)} />
      )}
    </div>
  )
}

function BrandCard({ brand, index }: { brand: Brand; index: number }) {
  const { state, toggle } = useStore()
  const following = state.followedBrands.includes(brand.name)
  const photo = state.listings.find((x) => x.brand === brand.name)?.image
  return (
    <article className="brand-card">
      <Link to={brandPath(brand.name)}>
        <div className={'brand-tile tone-' + (index % 4)}>
          {photo ? (
            <img src={photo} alt="" loading="lazy" />
          ) : (
            <span>{brand.name}</span>
          )}
          <ArrowUpRight size={18} />
        </div>
        <div className="brand-card-info">
          <h3>{brand.name}</h3>
          <p>
            {brand.country} · {brand.aesthetic}
          </p>
        </div>
      </Link>
      <button
        className={'follow-brand ' + (following ? 'active' : '')}
        aria-pressed={following}
        onClick={() => toggle('followedBrands', brand.name)}
        aria-label={(following ? 'Unfollow ' : 'Follow ') + brand.name}
      >
        {following ? <Check size={16} /> : <Plus size={16} />}
      </button>
    </article>
  )
}
function BrandForm({
  initial,
  onClose,
}: {
  initial: string
  onClose: () => void
}) {
  const { state, update, toast } = useStore()
  const [name, setName] = useState(initial)
  const [website, setWebsite] = useState('')
  const [social, setSocial] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  return (
    <Modal title="Suggest a brand" onClose={onClose}>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault()
          const normalized = labelKey(name)
          if (!normalized || !notes.trim()) {
            setError('Add a brand name and some supporting details.')
            return
          }
          const duplicate = [...brands, ...state.brandRequests].find(
            (x) => labelKey(x.name) === normalized,
          )
          if (duplicate) {
            setError(
              duplicate.name +
                ' already exists in the directory or review queue.',
            )
            return
          }
          if (!safeUrl(website) || (social && !safeUrl(social))) {
            setError('Use a full http or https link.')
            return
          }
          const request = {
            id: uid('brand'),
            name: name.trim(),
            website: safeUrl(website),
            social: safeUrl(social),
            notes: notes.trim(),
            status: 'Pending research',
          }
          update((s) => ({
            ...s,
            brandRequests: [...s.brandRequests, request],
          }))
          onClose()
          toast('Brand submitted for review.')
        }}
      >
        <label>
          Brand name
          <input
            required
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Official website
          <input
            required
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://"
          />
        </label>
        <label>
          Official social profile (optional)
          <input
            type="url"
            value={social}
            onChange={(e) => setSocial(e.target.value)}
            placeholder="https://"
          />
        </label>
        <label>
          What should we know?
          <textarea
            required
            maxLength={500}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What does the label make?"
          />
        </label>
        <DemoNote>
          Approval adds the brand to the directory. Each product still needs a
          separate review.
        </DemoNote>
        {error && <p role="alert">{error}</p>}
        <button className="button">
          Submit for demo review
          <ArrowRight size={15} />
        </button>
      </form>
    </Modal>
  )
}
export function Brands() {
  const { state } = useStore()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') || '')
  const [open, setOpen] = useState(false)
  const [aesthetic, setAesthetic] = useState('All aesthetics')
  const [following, setFollowing] = useState(false)
  const results = catalog(state).filter(
    (b) =>
      (!q || labelKey(b.name).includes(labelKey(q))) &&
      (aesthetic === 'All aesthetics' || b.aesthetic === aesthetic) &&
      (!following || state.followedBrands.includes(b.name)),
  )
  const requests = state.brandRequests.filter((x) => x.status !== 'Approved')
  return (
    <div className="page social-page">
      <PageHeading
        eyebrow="BRAND DIRECTORY"
        title="Explore brands"
        description="Browse by aesthetic or follow a label to find it again."
      >
        <button className="button secondary" onClick={() => setOpen(true)}>
          <Plus size={15} />
          Suggest a brand
        </button>
      </PageHeading>
      <div className="market-toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            type="search"
            aria-label="Search brands"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Find a brand"
          />
        </div>
        <button
          className={'chip ' + (following ? 'active' : '')}
          aria-pressed={following}
          onClick={() => setFollowing(!following)}
        >
          Following
        </button>
        <Select
          label="Aesthetic"
          value={aesthetic}
          onChange={setAesthetic}
          options={['All aesthetics', ...aesthetics, 'Independent']}
        />
        <span className="results-count">
          {results.length} {results.length === 1 ? 'brand' : 'brands'}
        </span>
      </div>
      {!!requests.length && (
        <details className="submission-history" open={!results.length}>
          <summary>
            Your brand submissions ({requests.length}) <Plus size={15} />
          </summary>
          {requests.map((request) => (
            <div key={request.id}>
              <strong>{request.name}</strong>
              <span className="status">{request.status}</span>
            </div>
          ))}
          <Link className="text-button" to="/admin?section=brand-submissions">
            Open demo admin
            <ArrowUpRight size={15} />
          </Link>
        </details>
      )}
      <div className="brand-grid">
        {results.map((b, i) => (
          <BrandCard brand={b} key={b.name} index={i} />
        ))}
      </div>
      <div className="brand-suggest">
        {!results.length && (
          <p>
            No matches in this selection.{' '}
            <button
              className="text-button"
              onClick={() => {
                setQ('')
                setAesthetic('All aesthetics')
                setFollowing(false)
              }}
            >
              Clear filters
            </button>
          </p>
        )}
        <h2>Can’t find your brand? Suggest it.</h2>
        <button className="button secondary" onClick={() => setOpen(true)}>
          Add a brand to the directory
          <ArrowRight size={15} />
        </button>
      </div>
      {open && <BrandForm initial={q.trim()} onClose={() => setOpen(false)} />}
    </div>
  )
}
export function BrandDetail() {
  const { name } = useParams()
  const { state, toggle } = useStore()
  const [save, setSave] = useState(false)
  const directory = catalog(state)
  const brand = directory.find((b) => b.name === name)
  if (!brand)
    return (
      <div className="page">
        <Empty
          title="This label isn’t in the directory yet"
          description="Suggest a brand and check back after review."
        >
          <Link
            className="button"
            to={'/brands?q=' + encodeURIComponent(name ?? '')}
          >
            Explore & suggest brands
          </Link>
        </Empty>
      </div>
    )
  const website = safeUrl(brand.website)
  const following = state.followedBrands.includes(brand.name)
  const cards = state.listings.filter((x) => x.brand === brand.name && !x.sold)
  const posts = state.posts.filter((x) =>
    outfitBrands(state, x).includes(brand.name),
  )
  const related = directory.filter(
    (b) => b.name !== brand.name && b.aesthetic === brand.aesthetic,
  )
  const alsoWorn = directory.filter(
    (b) =>
      b.name !== brand.name &&
      posts.some((p) => outfitBrands(state, p).includes(b.name)),
  )
  const suggestions = [...new Set([...related, ...alsoWorn])].slice(0, 6)
  return (
    <div className="page social-page">
      <Link className="back-link" to="/brands">
        <ArrowLeft size={15} />
        The brand directory
      </Link>
      <div className="brand-detail">
        <span className="eyebrow">
          {brand.country} · {brand.aesthetic}
        </span>
        <h1>{brand.name}</h1>
        <p>{brand.description}</p>
        {brand.range !== 'Not provided' && (
          <span className="small muted">
            Sample retail range · {brand.range}
          </span>
        )}
        <div className="button-row">
          <button
            className="button"
            aria-pressed={following}
            onClick={() => toggle('followedBrands', brand.name)}
          >
            {following ? 'Following' : 'Follow this brand'}
            {following ? <Check size={15} /> : <Plus size={15} />}
          </button>
          <button className="button secondary" onClick={() => setSave(true)}>
            <Bookmark
              size={15}
              fill={
                state.saved.includes(brandKey(brand.name))
                  ? 'currentColor'
                  : 'none'
              }
            />
            Save brand
          </button>
          {website && (
            <a
              href={website}
              className="text-button"
              target="_blank"
              rel="noreferrer"
            >
              {brand.country === 'Community submitted'
                ? 'Submitted website'
                : 'Official website'}
              <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </div>
      <div className="section-heading">
        <h2>Shop secondhand</h2>
        {!!cards.length && (
          <Link to={'/marketplace?q=' + encodeURIComponent(brand.name)}>
            View all
            <ArrowRight size={15} />
          </Link>
        )}
      </div>
      {cards.length ? (
        <div className="product-grid five">
          {cards.slice(0, 5).map((x) => (
            <ProductCard key={x.id} item={x} />
          ))}
        </div>
      ) : (
        <p className="muted">
          There are no active demo listings from {brand.name}.
        </p>
      )}
      <div className="section-heading">
        <h2>Community outfits</h2>
      </div>
      {posts.length ? (
        <div className="masonry">
          {posts.slice(0, 5).map((p, i) => (
            <FeedCard key={p.id} post={p} index={i} />
          ))}
        </div>
      ) : (
        <p className="muted">
          No one has tagged this label yet.{' '}
          <Link className="text-button" to="/community">
            Share an outfit
            <ArrowRight size={15} />
          </Link>
        </p>
      )}
      {!!suggestions.length && (
        <>
          <div className="section-heading">
            <h2>Related labels</h2>
          </div>
          <div className="tag-row">
            {suggestions.map((b) => (
              <Link key={b.name} className="chip" to={brandPath(b.name)}>
                {b.name}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </>
      )}
      {save && (
        <SaveDialog
          item={brandKey(brand.name)}
          onClose={() => setSave(false)}
        />
      )}
    </div>
  )
}
