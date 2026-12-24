import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ChevronDown,
  Repeat2,
  ShieldCheck,
  Star,
} from 'lucide-react'
import { DemoNote, Empty, Modal, PageHeading, Select } from '../components'
import { sellers, tradeSteps } from '../data'
import type { Listing } from '../data'
import { tradeEligible } from '../logic'
import { uid, useStore, type Trade } from '../store'
import { activity, isMine } from './shoppingActivity'

const stepActions = [
  'Accept & disclose fees',
  'Agree to sample fees',
  'Simulate arrival',
  'Approve inspection',
  'Simulate exchange',
  'Complete exchange',
]
const feeDetails = { service: 5, inspection: 10, shipping: 8 }
const totalFee = Object.values(feeDetails).reduce((sum, fee) => sum + fee, 0)
const formatId = (trade: Trade) => trade.id.slice(-8).toUpperCase()
const newDraft = (giving = '', wanting = ''): Trade => ({
  id: '',
  giving,
  wanting,
  extraItems: [],
  cash: 0,
  step: 0,
  status: 'Active',
  reviewed: false,
  history: [],
})

const samplePrefix = 'closet-'
const sourceId = (id: string) => id.replace(/^closet-/, '')
const sideIds = (t: Trade) => [t.giving, ...t.extraItems]
const samplePiece = (x: Listing): Listing => ({
  ...x,
  id: samplePrefix + x.id,
  owned: true,
  seller: 'me',
})
const label = (x: Listing) => x.name + ' · ' + x.size

function TradePreview({
  trade,
  inventory,
  compact = false,
}: {
  trade: Trade
  inventory: Map<string, Listing>
  compact?: boolean
}) {
  const { money } = useStore()
  const given = sideIds(trade)
    .map((id) => inventory.get(id))
    .filter((x): x is Listing => !!x)
  const received = inventory.get(trade.wanting)
  const givingValue = given.reduce((n, x) => n + x.price, 0) + trade.cash
  const itemView = (x: Listing, caption: string) => (
    <div key={x.id}>
      <img src={x.image} alt={x.name} />
      <small>{caption}</small>
      <strong>{x.name}</strong>
      <span>
        {money(x.price)} · {x.size}
      </span>
      <div className="trade-inspection">
        <ShieldCheck size={14} />
        {x.verified} · demo
      </div>
    </div>
  )
  return (
    <>
      <div className={'trade-visual' + (compact ? ' proposal-preview' : '')}>
        {given[0] ? (
          itemView(given[0], 'YOU GIVE')
        ) : (
          <div>Select a piece from your closet.</div>
        )}
        <Repeat2 size={22} />
        {received ? (
          itemView(received, 'YOU GET')
        ) : (
          <div>Select an available listing.</div>
        )}
      </div>
      {given.slice(1).map((x) => (
        <div className="trade-extra" key={x.id}>
          <img src={x.image} alt={x.name} />
          <span>
            + {label(x)}
            <small>{x.verified} · demo</small>
          </span>
          <strong>{money(x.price)}</strong>
        </div>
      ))}
      {trade.cash > 0 && (
        <p className="small">You also offer {money(trade.cash)} in cash.</p>
      )}
      <div className="trade-math">
        <span>Estimated value</span>
        <strong>
          {money(givingValue)} for {money(received?.price || 0)}
        </strong>
      </div>
      <div className="fee-breakdown">
        <span>Service · inspection · shipping</span>
        <strong>
          {money(feeDetails.service)} + {money(feeDetails.inspection)} +{' '}
          {money(feeDetails.shipping)}
        </strong>
        <span>Proposed fees per person</span>
        <strong>{money(totalFee)}</strong>
        <span>Your fees and cash</span>
        <strong>{money(totalFee + trade.cash)}</strong>
      </div>
      {received?.tradePreferences && (
        <p className="small">
          Seller preferences · {received.tradePreferences}
        </p>
      )}
    </>
  )
}

type Review = NonNullable<Trade['review']>
const reviewFields = [
  ['rating', 'Overall'],
  ['shipping', 'Shipping'],
  ['communication', 'Communication'],
  ['condition', 'Condition'],
] as const
function TradeReviews({
  trade,
  save,
}: {
  trade: Trade
  save: (other: boolean, review: Review) => void
}) {
  const [other, setOther] = useState(false)
  const [review, setReview] = useState<Review>({
    rating: 5,
    shipping: 5,
    communication: 5,
    condition: 5,
    comment: '',
  })
  const complete = other ? trade.otherReview : trade.review
  function switchPerson() {
    setOther(!other)
    setReview({
      rating: 5,
      shipping: 5,
      communication: 5,
      condition: 5,
      comment: '',
    })
  }
  return (
    <div className="exchange-review">
      <div className="section-heading">
        <h3>{other ? 'Partner review' : 'Your review'}</h3>
        <button className="text-button" onClick={switchPerson}>
          {other ? 'Return to your review' : 'Simulate partner review'}
        </button>
      </div>
      {complete ? (
        <>
          <strong>{complete.rating} / 5 · Completed exchange</strong>
          <p>{complete.comment}</p>
          <small>
            Shipping {complete.shipping}/5 · Communication{' '}
            {complete.communication}/5 · Condition {complete.condition}/5
          </small>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            save(other, review)
          }}
        >
          <div className="review-controls">
            {reviewFields.map(([key, title]) => (
              <Select
                label={title}
                key={key}
                value={review[key] + ' / 5'}
                onChange={(v) => setReview({ ...review, [key]: parseInt(v) })}
                options={[5, 4, 3, 2, 1].map((n) => n + ' / 5')}
              />
            ))}
          </div>
          <label>
            Feedback (optional)
            <textarea
              rows={2}
              maxLength={300}
              placeholder="How did the exchange go?"
              value={review.comment}
              onChange={(e) =>
                setReview({ ...review, comment: e.target.value })
              }
            />
          </label>
          <button className="button secondary">
            <Star size={15} />
            {other
              ? 'Submit partner review'
              : 'Leave a ' + review.rating + '-star demo review'}
          </button>
        </form>
      )}
      {trade.reviewed && (
        <p className="small">Your transaction review is recorded.</p>
      )}
    </div>
  )
}

export function Trades() {
  const { state, update, money, toast } = useStore()
  const [params, setParams] = useSearchParams()
  const requested = params.get('want')
  const eligible = state.listings.filter(tradeEligible)
  // A sample closet is separate from the public listings and contains no pending pieces.
  const examples = state.listings
    .filter(
      (x) =>
        [
          'item-2',
          'item-4',
          'item-6',
          'item-10',
          'item-15',
          'item-19',
          'item-28',
          'item-38',
        ].includes(x.id) && !isMine(x),
    )
    .map(samplePiece)
  const inventory = new Map(
    [...state.listings, ...examples].map((x) => [x.id, x]),
  )
  const collection = [
    ...eligible.filter(isMine),
    ...examples.filter(tradeEligible),
  ]
  const external = eligible.filter((x) => !isMine(x))
  const [draft, setDraft] = useState<Trade | null>(() =>
    requested && state.age === '18+' ? begin(requested) : null,
  )
  const [error, setError] = useState('')
  const adult = state.age === '18+'
  function begin(wantedId: string) {
    return newDraft(
      collection.find((x) => sourceId(x.id) !== wantedId)?.id,
      wantedId,
    )
  }
  function canTransact() {
    if (adult) return true
    toast('Trading is restricted to adults 18+. You can still browse listings.')
    return false
  }
  function validate(trade: Trade) {
    const target = inventory.get(trade.wanting)
    if (!target || isMine(target) || !tradeEligible(target))
      return 'Choose an eligible piece from another member.'
    const giving = sideIds(trade)
    if (
      new Set(giving.map(sourceId)).size !== giving.length ||
      giving.some((id) => sourceId(id) === target.id)
    )
      return 'Choose a different piece on each side of the trade.'
    if (!giving.every((id) => collection.some((x) => x.id === id)))
      return 'Each piece you give must be in your closet and pass its required review.'
    if (!Number.isFinite(trade.cash) || trade.cash < 0 || trade.cash > 1000)
      return 'Enter a cash amount between $0 and $1,000.'
    return ''
  }
  function close() {
    setDraft(null)
    setError('')
    if (requested) setParams({}, { replace: true })
  }
  function edit(t: Trade) {
    if (!canTransact()) return
    setDraft(t)
    setError('')
  }
  function save(next: Trade, message: string, mine = true) {
    const target = inventory.get(next.wanting)
    const title = (target?.name || 'Exchange') + ' · ' + message
    const eventTime = new Date().toLocaleString()
    const record = {
      ...next,
      history: [...next.history, eventTime + ' · ' + message],
    }
    update((s) => ({
      ...s,
      ...(target ? activity(s, target, target.seller, title, mine) : {}),
      trades: s.trades.some((t) => t.id === record.id)
        ? s.trades.map((t) => (t.id === record.id ? record : t))
        : [record, ...s.trades],
    }))
    toast(message)
  }
  function propose(e: FormEvent) {
    e.preventDefault()
    if (!draft || !canTransact()) return
    const message = validate(draft)
    if (message) {
      setError(message)
      return
    }
    const terms =
      sideIds(draft)
        .map((id) => inventory.get(id)?.name)
        .join(', ') + (draft.cash ? ' + ' + money(draft.cash) : '')
    const before = state.trades.find((t) => t.id === draft.id)
    if (
      before &&
      before.giving === draft.giving &&
      before.cash === draft.cash &&
      before.extraItems.join() === draft.extraItems.join()
    ) {
      setError('Change a piece or the cash amount to make a counteroffer.')
      return
    }
    save(
      { ...draft, id: draft.id || uid('trade') },
      (draft.id ? 'Counterproposal sent. ' : 'Trade proposed. ') +
        terms +
        ' for ' +
        inventory.get(draft.wanting)?.name +
        '.',
    )
    close()
  }
  function advance(t: Trade) {
    if (!canTransact() || t.status !== 'Active' || t.step >= 6) return
    const problem = validate(t)
    if (problem) {
      toast(problem)
      return
    }
    save(
      { ...t, step: t.step + 1 },
      tradeSteps[t.step + 1] + ' · demo exchange',
      false,
    )
  }
  function cancel(t: Trade, reason: string) {
    if (!canTransact()) return
    const returns = t.step >= 2
    save(
      {
        ...t,
        status: returns ? 'Cancelled · return & refund pending' : 'Declined',
      },
      reason +
        (returns
          ? '. Any received pieces go back to their owners. Fees await refund review.'
          : '. No fees incurred.'),
    )
  }
  function finishReturn(t: Trade) {
    if (!canTransact()) return
    save(
      { ...t, status: 'Returned · applicable fees refunded (demo)' },
      'Received pieces returned. Each person gets ' +
        money(totalFee) +
        ' in simulated fees back. No cash exchanged.',
      false,
    )
  }
  function saveReview(t: Trade, other: boolean, review: Review) {
    if (
      !canTransact() ||
      t.status !== 'Active' ||
      t.step !== 6 ||
      (other ? t.otherReview : t.reviewed)
    )
      return
    save(
      other ? { ...t, otherReview: review } : { ...t, reviewed: true, review },
      other
        ? 'Partner review recorded.'
        : 'Your transaction review is recorded.',
      !other,
    )
  }
  // Migrate the five original example trades to their own closet copies when opened.
  const trades = state.trades.map((t) => ({
    ...t,
    giving: examples.some((x) => x.id === samplePrefix + t.giving)
      ? samplePrefix + t.giving
      : t.giving,
  }))
  const unavailable = requested && !external.some((x) => x.id === requested)
  return (
    <div className="page trade-page">
      <PageHeading
        eyebrow="PROTECTED TRADES"
        title="A fair exchange."
        description="Trade pieces from your closet and follow both parcels through inspection."
      >
        <button
          className="button"
          onClick={() => edit(begin(external[0]?.id || ''))}
        >
          <Repeat2 size={16} />
          Propose a trade
        </button>
      </PageHeading>
      <div className="info-strip">
        <ShieldCheck size={20} />
        <span>
          Both sides must meet their review requirements. All inspections, fees,
          shipments and payments are simulated. Only adults can trade.
        </span>
      </div>
      {requested && !adult && (
        <p role="alert">Trading is restricted to adults 18+.</p>
      )}
      <div className="trade-grid">
        {trades.map((t) => {
          const target = inventory.get(t.wanting)
          const active = t.status === 'Active' && t.step < 6
          const status = t.status === 'Active' ? tradeSteps[t.step] : t.status
          const problem = validate(t)
          return (
            <article key={t.id} className="trade-card">
              <div className="section-heading">
                <span
                  className={'status ' + (t.status === 'Active' ? 'green' : '')}
                >
                  {status}
                </span>
                <small>
                  @
                  {sellers.find((s) => s.id === target?.seller)?.handle ||
                    'member'}{' '}
                  · {formatId(t)}
                </small>
              </div>
              <TradePreview trade={t} inventory={inventory} />
              <ol className="trade-progress">
                {tradeSteps.map((s, i) => (
                  <li
                    className={i <= t.step ? 'done' : ''}
                    key={s}
                    aria-current={i === t.step ? 'step' : undefined}
                  >
                    {i < t.step ? <Check size={12} /> : <span>{i + 1}</span>}
                    {s}
                  </li>
                ))}
              </ol>
              {active && (
                <>
                  {t.step === 0 && (
                    <p className="small muted">
                      Accept on behalf of the other member to preview the
                      exchange.
                    </p>
                  )}
                  {t.step === 1 && (
                    <p className="small muted">
                      Both sides have agreed. Each member confirms{' '}
                      {money(totalFee)} in simulated fees before shipping.
                    </p>
                  )}
                  {t.step === 2 && (
                    <div className="info-panel small">
                      Both members receive a sample label for the review center.
                      Your package uses {formatId(t)}-A. The other uses{' '}
                      {formatId(t)}-B. Leave the parcels unshipped in this demo.
                    </div>
                  )}
                  {t.step === 3 && (
                    <p className="small muted">
                      Both parcels arrived. Compare all pieces with the listing
                      photos, measurements and condition reports before
                      releasing them.
                    </p>
                  )}
                  {t.step === 4 && (
                    <p className="small muted">
                      Each piece passed its simulated inspection. The center can
                      now forward both packages.
                    </p>
                  )}
                  {t.step === 5 && (
                    <p className="small muted">
                      Both pieces have been forwarded. Confirm receipt for both
                      members to unlock reviews.
                    </p>
                  )}
                  {problem && <p role="alert">{problem}</p>}
                  <div className="button-row">
                    <button
                      className="button"
                      disabled={!!problem}
                      onClick={() => advance(t)}
                    >
                      {stepActions[t.step]}
                      <ArrowRight size={14} />
                    </button>
                    {t.step === 0 && (
                      <button className="text-button" onClick={() => edit(t)}>
                        Counter
                      </button>
                    )}
                    {t.step < 2 && (
                      <button
                        className="text-button"
                        onClick={() => cancel(t, 'Trade declined')}
                      >
                        Decline
                      </button>
                    )}
                    {t.step === 2 && (
                      <button
                        className="text-button"
                        onClick={() => cancel(t, 'One parcel did not arrive')}
                      >
                        Simulate a missing parcel
                      </button>
                    )}
                    {t.step === 3 && (
                      <button
                        className="text-button"
                        onClick={() => cancel(t, 'Inspection failed')}
                      >
                        Simulate a failed inspection
                      </button>
                    )}
                  </div>
                </>
              )}
              {t.status.includes('return & refund pending') && (
                <>
                  <p className="small">{t.history.at(-1)}</p>
                  <button
                    className="button secondary"
                    onClick={() => finishReturn(t)}
                  >
                    Complete demo return & refund
                  </button>
                </>
              )}
              {t.step === 6 && t.status === 'Active' && (
                <TradeReviews
                  trade={t}
                  save={(other, r) => saveReview(t, other, r)}
                />
              )}
              <details className="trade-log">
                <summary>
                  Exchange history
                  <ChevronDown size={15} />
                </summary>
                {t.history.map((h, i) => (
                  <p key={i}>{h}</p>
                ))}
              </details>
            </article>
          )
        })}
      </div>
      {draft && (
        <Modal
          title={draft.id ? 'Counter this proposal' : 'Propose a trade'}
          onClose={close}
          wide
        >
          {unavailable ? (
            <Empty
              title="That piece is unavailable for trade."
              description="Choose a reviewed, trade-ready piece listed by another member."
            >
              <Link to="/marketplace" className="button">
                Browse the marketplace
              </Link>
            </Empty>
          ) : (
            <form className="trade-form" onSubmit={propose}>
              <div className="form-stack">
                <label>
                  You give
                  <select
                    aria-label="You give"
                    required
                    value={draft.giving}
                    onChange={(e) => {
                      setError('')
                      setDraft({
                        ...draft,
                        giving: e.target.value,
                        extraItems: draft.extraItems.filter(
                          (id) => id !== e.target.value,
                        ),
                      })
                    }}
                  >
                    <option value="" disabled>
                      Choose your piece
                    </option>
                    {collection
                      .filter((x) => sourceId(x.id) !== draft.wanting)
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {label(x)} · {money(x.price)}
                          {x.id.startsWith(samplePrefix)
                            ? ' · Sample closet'
                            : ''}
                        </option>
                      ))}
                  </select>
                </label>
                <label>
                  You want
                  <select
                    aria-label="You want"
                    required
                    value={draft.wanting}
                    disabled={!!draft.id}
                    onChange={(e) => {
                      setError('')
                      setDraft({ ...draft, wanting: e.target.value })
                    }}
                  >
                    <option value="" disabled>
                      Choose their piece
                    </option>
                    {external
                      .filter(
                        (x) => !sideIds(draft).map(sourceId).includes(x.id),
                      )
                      .map((x) => (
                        <option value={x.id} key={x.id}>
                          {label(x)} · {money(x.price)}
                        </option>
                      ))}
                  </select>
                </label>
                <fieldset className="add-pieces">
                  <legend>Include another piece</legend>
                  {collection
                    .filter(
                      (x) =>
                        x.id !== draft.giving &&
                        sourceId(x.id) !== draft.wanting,
                    )
                    .map((x) => (
                      <label key={x.id} className="check-label">
                        <input
                          type="checkbox"
                          checked={draft.extraItems.includes(x.id)}
                          onChange={(e) => {
                            setError('')
                            setDraft({
                              ...draft,
                              extraItems: e.target.checked
                                ? [...draft.extraItems, x.id]
                                : draft.extraItems.filter((id) => id !== x.id),
                            })
                          }}
                        />
                        {x.name} · {money(x.price)}
                      </label>
                    ))}
                </fieldset>
                <label>
                  Add cash (USD)
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    step="0.01"
                    value={draft.cash || ''}
                    placeholder="0"
                    onChange={(e) => {
                      setError('')
                      setDraft({ ...draft, cash: Number(e.target.value) })
                    }}
                  />
                </label>
              </div>
              <div>
                <TradePreview compact trade={draft} inventory={inventory} />
                <DemoNote>
                  Your sample closet includes reviewed examples. Additional
                  pieces appear here after their review. No money or parcels
                  change hands.
                </DemoNote>
                {error && <p role="alert">{error}</p>}
                <button className="button full">
                  {draft.id
                    ? 'Send counterproposal'
                    : 'Send demo trade request'}
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </div>
  )
}
