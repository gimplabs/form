import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  Download,
  Flag,
  ImagePlus,
  Info,
  Leaf,
  Lock,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react'
import {
  DemoNote,
  Empty,
  IconButton,
  PageHeading,
  ProductCard,
  Select,
  Upload,
} from '../components'
import { image, sellers } from '../data'
import { config } from '../config'
import { defaultStyle, readImage, uid, useStore } from '../store'
import { needsPhysicalReview } from '../logic'
import { isMine } from './shoppingActivity'

export function Messages() {
  const { state, update, toast, money } = useStore()
  const [params, setParams] = useSearchParams()
  const requestedSeller = params.get('seller')
  const chat = requestedSeller
    ? state.conversations.find((c) => c.seller === requestedSeller)
    : params.get('view') === 'list'
      ? undefined
      : state.conversations[0]
  const active = chat?.id ?? ''
  const [q, setQ] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const text = drafts[active] ?? ''
  const setText = (value: string) =>
    setDrafts((previous) => ({ ...previous, [active]: value }))
  const [safety, setSafety] = useState('')
  const [menu, setMenu] = useState(false)
  const seller = sellers.find((x) => x.id === chat?.seller)
  const item = state.listings.find((x) => x.id === chat?.item)
  function selectConversation(seller?: string) {
    setParams(seller ? { seller } : { view: 'list' }, { replace: true })
    setSafety('')
    setMenu(false)
  }
  useEffect(() => {
    if (!requestedSeller || !sellers.some((s) => s.id === requestedSeller))
      return
    const id = `chat-${requestedSeller}`
    update((s) =>
      s.conversations.some((c) => c.seller === requestedSeller)
        ? s
        : {
            ...s,
            conversations: [
              ...s.conversations,
              {
                id,
                seller: requestedSeller,
                item:
                  s.listings.find((x) => x.seller === requestedSeller)?.id ||
                  'item-1',
                blocked: false,
                messages: [],
              },
            ],
          },
    )
  }, [requestedSeller, update])
  function send(message = text) {
    if (!chat || chat.blocked) return
    if (state.age !== '18+') {
      setSafety(
        'The sample conversations belong to adult accounts. Messaging is disabled for under-18 profiles in this preview.',
      )
      return
    }
    const sensitive =
      /(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:\+?\d[\d ()-]{7,}\d)|\b\d{1,6}\s+[a-zA-Z .]+\s(?:street|st|avenue|ave|road|rd|lane|ln|drive|dr)\b)/i
    if (sensitive.test(message)) {
      setSafety(
        'This looks like an email, phone number, or address. Keep personal contact details out of messages and use the protected workflow. Your message was not sent.',
      )
      return
    }
    if (!message.trim()) return
    update((s) => ({
      ...s,
      conversations: s.conversations.map((c) =>
        c.id === active
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: uid('message'),
                  text: message.trim(),
                  mine: true,
                  time: new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  }),
                },
              ],
            }
          : c,
      ),
    }))
    setText('')
    setSafety('')
  }
  return (
    <div className="page inbox-page">
      <PageHeading
        eyebrow="GOOD CLOTHES. GOOD CONVERSATIONS."
        title="The inbox."
      />
      <div className={`inbox ${active ? 'has-active' : ''}`}>
        <aside className="conversation-list">
          <div className="search-field">
            <Search size={16} />
            <input
              aria-label="Search conversations"
              placeholder="Search conversations"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {state.conversations
            .filter((c) => {
              const s = sellers.find((x) => x.id === c.seller)
              return `${s?.name} ${c.messages.map((m) => m.text).join(' ')}`
                .toLowerCase()
                .includes(q.toLowerCase())
            })
            .map((c) => {
              const s = sellers.find((x) => x.id === c.seller)
              return (
                <button
                  key={c.id}
                  className={active === c.id ? 'active' : ''}
                  onClick={() => selectConversation(c.seller)}
                >
                  <img src={s?.image || image('street-12')} alt="" />
                  <span>
                    <strong>{s?.name || 'Demo member'}</strong>
                    <small>
                      {c.blocked
                        ? 'Conversation blocked'
                        : c.messages.at(-1)?.text.startsWith('data:')
                          ? 'Image attachment'
                          : c.messages.at(-1)?.text || 'Start a conversation'}
                    </small>
                  </span>
                  <span className="tiny-dot" />
                </button>
              )
            })}
        </aside>
        {chat ? (
          <section className="conversation">
            <div className="chat-header">
              <button
                className="text-button mobile-chat-back"
                onClick={() => selectConversation()}
              >
                Back
              </button>
              <Link to={`/profile/${seller?.id}`}>
                <img src={seller?.image} alt="" />
                <span>
                  <strong>{seller?.name}</strong>
                  <small>
                    Adult demo account · usually replies within a day
                  </small>
                </span>
              </Link>
              <div className="notification-wrap">
                <IconButton
                  label="Conversation options"
                  onClick={() => setMenu(!menu)}
                >
                  <MoreHorizontal size={22} />
                </IconButton>
                {menu && (
                  <div className="dropdown">
                    <button
                      onClick={() => {
                        update((s) => ({
                          ...s,
                          reports: [
                            ...s.reports,
                            {
                              id: uid('report'),
                              target: chat.id,
                              reason: 'Reported conversation',
                              status: 'Open',
                            },
                          ],
                        }))
                        setMenu(false)
                        toast('Report added to the local moderation queue.')
                      }}
                    >
                      <Flag size={14} />
                      Report conversation
                    </button>
                    <button
                      onClick={() => {
                        update((s) => ({
                          ...s,
                          conversations: s.conversations.map((c) =>
                            c.id === active ? { ...c, blocked: !c.blocked } : c,
                          ),
                        }))
                        setMenu(false)
                      }}
                    >
                      <Lock size={14} />
                      {chat.blocked ? 'Unblock' : 'Block'} member
                    </button>
                  </div>
                )}
              </div>
            </div>
            {item && (
              <Link className="chat-listing" to={`/item/${item.id}`}>
                <img src={item.image} alt={item.name} />
                <span>
                  <strong>{item.name}</strong>
                  <small>
                    {item.brand} · {money(item.price)}
                  </small>
                </span>
                <ArrowUpRight size={16} />
              </Link>
            )}
            <div className="chat-messages">
              <span className="chat-date">TODAY · LOCAL DEMONSTRATION</span>
              {chat.messages.map((m) => (
                <div className={`message ${m.mine ? 'mine' : ''}`} key={m.id}>
                  <div>
                    {m.text.startsWith('data:image') ? (
                      <img src={m.text} alt="Demonstration attachment" />
                    ) : (
                      m.text
                    )}
                  </div>
                  <small>
                    {m.time}
                    {m.mine ? ' · Delivered (demo)' : ''}
                  </small>
                </div>
              ))}
            </div>
            {safety && (
              <div className="safety-message" role="alert">
                <ShieldCheck size={18} />
                {safety}
                <IconButton
                  label="Dismiss safety message"
                  onClick={() => setSafety('')}
                >
                  <X size={15} />
                </IconButton>
              </div>
            )}
            {chat.blocked ? (
              <div className="info-strip">
                <Lock size={17} />
                This member is blocked. Unblock them from the conversation menu.
              </div>
            ) : (
              <form
                className="message-compose"
                onSubmit={(e) => {
                  e.preventDefault()
                  send()
                }}
              >
                <label
                  className="icon-button"
                  title="Attach a demonstration image"
                >
                  <ImagePlus size={20} />
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (file)
                        try {
                          if (state.age !== '18+') {
                            setSafety(
                              'Attachments are disabled for under-18 profiles in this preview.',
                            )
                            return
                          }
                          const attachment = await readImage(file)
                          update((s) => ({
                            ...s,
                            conversations: s.conversations.map((c) =>
                              c.id === active
                                ? {
                                    ...c,
                                    messages: [
                                      ...c.messages,
                                      {
                                        id: uid('message'),
                                        text: attachment,
                                        mine: true,
                                        time: 'Just now',
                                      },
                                    ],
                                  }
                                : c,
                            ),
                          }))
                        } catch (error) {
                          toast((error as Error).message)
                        }
                    }}
                  />
                </label>
                <input
                  aria-label="Message"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Keep the conversation here"
                />
                <button className="button compact" aria-label="Send message">
                  <Send size={17} />
                </button>
              </form>
            )}
            <div className="chat-footnote">
              <ShieldCheck size={12} />
              Personal contact details are blocked by local pattern checks. Not
              a production safety system.
            </div>
          </section>
        ) : (
          <Empty
            title="A conversation starts here."
            description="Select a message to keep things moving."
          />
        )}
      </div>
    </div>
  )
}

const stores = [
  {
    name: 'Second Story Collective',
    type: 'Vintage & everyday essentials',
    distance: '0.4',
    address: 'Sample stop · North Brooklyn',
    x: 30,
    y: 35,
  },
  {
    name: 'The Good Find',
    type: 'Curated secondhand & workwear',
    distance: '0.8',
    address: 'Sample stop · Williamsburg',
    x: 62,
    y: 57,
  },
  {
    name: 'Yesterday’s Uniform',
    type: 'Denim, outerwear & archive',
    distance: '1.2',
    address: 'Sample stop · Greenpoint',
    x: 57,
    y: 21,
  },
  {
    name: 'Community Closet',
    type: 'Affordable basics & donation shop',
    distance: '1.6',
    address: 'Sample stop · East Williamsburg',
    x: 78,
    y: 73,
  },
]
export function Thrift() {
  const { state, update, toast } = useStore()
  const [location, setLocation] = useState('Brooklyn, NY')
  const [active, setActive] = useState(0)
  const [tab, setTab] = useState('The neighborhood')
  const [photo, setPhoto] = useState('')
  const [category, setCategory] = useState('Canvas work jacket')
  const checklist = [
    'A relaxed, neutral outer layer',
    'Straight-leg denim in my size',
    'A simple white or cream tee',
    'Everyday shoes in good condition',
    'One piece that surprises me',
  ]
  return (
    <div className="page">
      <PageHeading
        eyebrow="GET OFFLINE. FIND SOMETHING GOOD."
        title="The thrill of the find."
        description="Your next favorite piece might be around the corner."
      >
        <span className="thrift-heading-icon">
          <Leaf size={30} strokeWidth={1.2} />
        </span>
      </PageHeading>
      <div className="tab-links">
        {[
          'The neighborhood',
          'Your thrift checklist',
          'Sourcing guide',
          'Community finds',
        ].map((t) => (
          <button
            key={t}
            className={tab === t ? 'active' : ''}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'The neighborhood' && (
        <>
          <div className="market-toolbar">
            <form
              className="search-field"
              onSubmit={(e) => {
                e.preventDefault()
                toast(
                  `Showing illustrative neighborhood results for “${location}”. Live location search is not connected.`,
                )
              }}
            >
              <MapPin size={17} />
              <input
                aria-label="Neighborhood"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <button className="text-button">
                Explore
                <ArrowRight size={14} />
              </button>
            </form>
            <span className="small muted">
              Fictional shops · sample distances · no inventory claims
            </span>
          </div>
          <div className="thrift-layout">
            <div className="thrift-shops">
              {stores.map((s, i) => (
                <button
                  className={`thrift-shop ${active === i ? 'active' : ''}`}
                  key={s.name}
                  onClick={() => setActive(i)}
                >
                  <span className="store-number">0{i + 1}</span>
                  <div>
                    <strong>{s.name}</strong>
                    <p>{s.type}</p>
                    <small>{s.address}</small>
                  </div>
                  <span>
                    {s.distance} mi
                    <ArrowUpRight size={16} />
                  </span>
                </button>
              ))}
            </div>
            <div
              className="demo-map"
              aria-label="Illustrative neighborhood map"
            >
              <div className="map-river" />
              <div className="map-streets" />
              <span className="map-label one">GREENPOINT</span>
              <span className="map-label two">WILLIAMSBURG</span>
              <span className="map-label three">EAST RIVER</span>
              {stores.map((s, i) => (
                <button
                  key={s.name}
                  aria-label={`Select ${s.name}`}
                  className={`map-pin ${active === i ? 'active' : ''}`}
                  style={{ left: `${s.x}%`, top: `${s.y}%` }}
                  onClick={() => setActive(i)}
                >
                  {i + 1}
                </button>
              ))}
              <div className="map-info">
                <MapPin size={17} />
                <span>
                  <strong>{stores[active].name}</strong>
                  <small>
                    Conceptual location · not a live business listing
                  </small>
                </span>
              </div>
              <span className="map-disclaimer">
                ILLUSTRATIVE MAP · NO LIVE LOCATION DATA
              </span>
            </div>
          </div>
        </>
      )}
      {tab === 'Your thrift checklist' && (
        <div className="checklist-layout">
          <div className="info-panel">
            <span className="eyebrow">LESS RANDOM. MORE YOU.</span>
            <h2>A little intention goes a long way.</h2>
            <p>
              Check your wardrobe before you head out. Look at condition, fit,
              and fabric. Leave room for a happy accident.
            </p>
            <Link to="/wardrobe" className="text-button">
              See what’s already yours
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="thrift-checklist">
            {checklist.map((c) => (
              <label
                key={c}
                className={state.checklist.includes(c) ? 'checked' : ''}
              >
                <input
                  type="checkbox"
                  checked={state.checklist.includes(c)}
                  onChange={() =>
                    update((s) => ({
                      ...s,
                      checklist: s.checklist.includes(c)
                        ? s.checklist.filter((x) => x !== c)
                        : [...s.checklist, c],
                    }))
                  }
                />
                <span>{c}</span>
                <Check size={17} />
              </label>
            ))}
            <p className="small muted">
              {state.checklist.length} of {checklist.length} found. Progress
              saves locally.
            </p>
          </div>
        </div>
      )}
      {tab === 'Sourcing guide' && (
        <div className="checklist-layout">
          <div className="form-stack">
            <Upload
              value={photo}
              onImage={setPhoto}
              label="Bring a reference on your thrift trip"
            />
            <Select
              label="What are you looking for?"
              value={category}
              onChange={setCategory}
              options={[
                'Canvas work jacket',
                'Straight-leg denim',
                'Textured knit',
                'Leather boots',
              ]}
            />
            <DemoNote>
              Choose a category manually. Image-based clothing identification is
              conceptual.
            </DemoNote>
          </div>
          <div className="info-panel">
            <span className="eyebrow">THE PIECE IS A FEELING, TOO.</span>
            <h2>{category}</h2>
            <p>
              Look for{' '}
              {category.includes('jacket')
                ? 'sturdy cotton canvas, a boxy cut, worn-in texture, and useful pockets'
                : category.includes('denim')
                  ? 'a straight silhouette, substantial cotton, intact seams, and a comfortable rise'
                  : category.includes('knit')
                    ? 'interesting texture, an easy drape, and secure seams without significant pilling'
                    : 'a sturdy sole, clean inner lining, and supple leather without structural cracks'}
              .
            </p>
            <h3>Words to keep in your pocket.</h3>
            <div className="tag-row">
              {[
                'vintage',
                'relaxed fit',
                category.toLowerCase(),
                'secondhand',
              ].map((t) => (
                <span className="chip" key={t}>
                  {t}
                </span>
              ))}
            </div>
            <h3>Try a similar name.</h3>
            <p>
              Carhartt, Dickies, Uniqlo, or an unbranded vintage equivalent.
              Prioritize condition and fit over the label.
            </p>
            <p className="small muted">
              Sample thrift budget: $15–45. Illustrative range, not a live price
              comparison. No store inventory is known.
            </p>
            <button
              className="text-button"
              onClick={() => {
                setTab('Your thrift checklist')
                toast('Use your saved checklist to keep this trip focused.')
              }}
            >
              Take your checklist
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      )}
      {tab === 'Community finds' && (
        <div className="product-grid five">
          {state.listings
            .filter((x) => x.price < 50)
            .slice(0, 10)
            .map((x) => (
              <ProductCard key={x.id} item={x} />
            ))}
        </div>
      )}
    </div>
  )
}

export function Discounts() {
  const { state, update, money, toast } = useStore()
  return (
    <div className="page">
      <PageHeading
        eyebrow="GOOD STYLE. A LITTLE LESS."
        title="Worth a second look."
        description="Sample price drops, secondhand deals, and pieces within reach."
      >
        <button
          className="button secondary"
          onClick={() => {
            update((s) => ({
              ...s,
              notifications: [
                ...s.notifications,
                'Demo price alert enabled for your saved items.',
              ],
            }))
            toast(
              'Sample alert preference saved. Background monitoring is conceptual.',
            )
          }}
        >
          <Bell size={15} />
          Enable sample alerts
        </button>
      </PageHeading>
      <div className="info-strip">
        <Tag size={19} />
        <span>
          Every price and reduction shown is simulated. No live retailer feeds,
          scraping, or sponsored promotions are used.
        </span>
      </div>
      <div className="product-grid five">
        {state.listings
          .filter((x) => x.originalPrice)
          .map((x) => (
            <div key={x.id} className="discount-card">
              <ProductCard item={x} />
              <p>
                <span className="sample-old">{money(x.originalPrice!)}</span>
                <span className="discount-label">
                  Sample drop ·{' '}
                  {Math.round((1 - x.price / x.originalPrice!) * 100)}%
                </span>
              </p>
              <small className="muted">
                Illustrative earlier price, not an advertised retail comparison.
              </small>
            </div>
          ))}
      </div>
      <DemoNote>
        Future monitoring requires authorized merchant feeds, reliable price
        histories, attribution, and scheduled jobs. Affiliate and promoted
        content would be disclosed.
      </DemoNote>
    </div>
  )
}

const settingsSections = [
  ['connections', 'Connected accounts'],
  ['region', 'Region & account'],
  ['recommendations', 'Your recommendations'],
  ['data', 'Local data'],
] as const

export function Settings() {
  const { state, update, toast } = useStore()
  const [params, setParams] = useSearchParams()
  const tab =
    settingsSections.find(([id]) => id === params.get('section'))?.[1] ??
    settingsSections[0][1]
  const [reference, setReference] = useState('')
  const [photo, setPhoto] = useState('')
  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: 'application/json',
    })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'form-demo-data.json'
    link.click()
    URL.revokeObjectURL(link.href)
    toast('Your local preview data was exported.')
  }
  return (
    <div className="page narrow">
      <PageHeading eyebrow="A LITTLE MORE YOURS." title="Your preferences." />
      <div className="tab-links">
        {settingsSections.map(([section, t]) => (
          <button
            key={section}
            aria-pressed={tab === t}
            className={tab === t ? 'active' : ''}
            onClick={() => setParams({ section }, { replace: true })}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'Connected accounts' && (
        <>
          <h2>Inspiration, wherever you find it.</h2>
          <p className="muted">
            External account imports depend on official API access and platform
            authorization. We never ask for your passwords.
          </p>
          <div className="integration-list">
            {['Grailed', 'Depop', 'SSENSE', 'Pinterest'].map((p, i) => (
              <div key={p}>
                <span className="integration-letter">{p[0]}</span>
                <span>
                  <strong>{p}</strong>
                  <small>
                    {i === 3
                      ? 'Official API exists; approval, scopes & consent required'
                      : 'Account importing is conceptual; access not established'}
                  </small>
                </span>
                <span className="status">Pending authorization</span>
              </div>
            ))}
          </div>
          <div className="section-heading">
            <h2>Start with a reference.</h2>
          </div>
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault()
              update((s) => ({
                ...s,
                imports: [...s.imports, { type: 'link', value: reference }],
              }))
              setReference('')
              toast('Reference saved locally. No external page was fetched.')
            }}
          >
            <label>
              Manually add a product or inspiration link
              <input
                type="url"
                required
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="https://"
              />
            </label>
            <button className="button secondary">
              Save reference
              <Plus size={15} />
            </button>
          </form>
          <div className="form-grid spaced">
            <Upload
              value={photo}
              onImage={(v) => {
                setPhoto(v)
                update((s) => ({
                  ...s,
                  imports: [...s.imports, { type: 'image', value: v }],
                }))
                toast('Inspiration image saved locally.')
              }}
              label="Import an inspiration image"
            />
            <div className="info-panel">
              <h3>Bring your own data.</h3>
              <p>
                Import a JSON array of reference links from a file you provide.
                No external credentials required.
              </p>
              <label className="button secondary">
                Import references
                <input
                  className="sr-only"
                  type="file"
                  accept="application/json"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    try {
                      const parsed = JSON.parse(await file.text())
                      if (
                        !Array.isArray(parsed) ||
                        parsed.some(
                          (x) =>
                            typeof x !== 'string' || !/^https?:\/\//.test(x),
                        )
                      )
                        throw new Error()
                      update((s) => ({
                        ...s,
                        imports: [
                          ...s.imports,
                          ...parsed
                            .slice(0, 100)
                            .map((value) => ({ type: 'link', value })),
                        ],
                      }))
                      toast('Your reference links were imported.')
                    } catch {
                      toast(
                        'Use a JSON array of http(s) link strings, up to 100 entries.',
                      )
                    }
                  }}
                />
              </label>
            </div>
          </div>
          <div className="reference-list">
            {state.imports.map((r, i) => (
              <div key={i}>
                {r.type === 'image' ? (
                  <img src={r.value} alt="Saved inspiration reference" />
                ) : (
                  <a href={r.value} target="_blank" rel="noreferrer">
                    {r.value}
                    <ArrowUpRight size={13} />
                  </a>
                )}
                <button
                  className="text-button"
                  onClick={() =>
                    update((s) => ({
                      ...s,
                      imports: s.imports.filter((_, j) => j !== i),
                    }))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <Link className="text-button" to="/onboarding">
            Add your favorite brands
            <ArrowRight size={15} />
          </Link>
        </>
      )}
      {tab === 'Region & account' && (
        <div className="form-stack">
          <Select
            label="Display currency"
            value={state.currency}
            onChange={(v) =>
              update((s) => ({ ...s, currency: v as typeof state.currency }))
            }
            options={Object.keys(config.currencies)}
          />
          <p className="small muted">
            Sample exchange rates: USD 1 · GBP 0.79 · EUR 0.92 · JPY 150 · CAD
            1.36. Not live rates.
          </p>
          <Select
            label="Region"
            value={state.region}
            onChange={(v) => update((s) => ({ ...s, region: v }))}
            options={[
              'United States',
              'United Kingdom',
              'European Union',
              'Japan',
              'Canada',
            ]}
          />
          <Select
            label="Preferred language"
            value={state.language}
            onChange={(v) => update((s) => ({ ...s, language: v }))}
            options={['English', 'French', 'Japanese', 'Spanish']}
          />
          <p className="small muted">
            Language preference is saved for future localization. This preview’s
            interface remains English.
          </p>
          <Select
            label="Sizing preference"
            value={state.sizing}
            onChange={(v) => update((s) => ({ ...s, sizing: v }))}
            options={['US', 'UK', 'EU', 'JP']}
          />
          <p className="small muted">
            Source sizes are preserved. Brand-specific size conversions require
            production sizing data.
          </p>
          <Select
            label="Demo account age group"
            value={state.age}
            onChange={(v) => update((s) => ({ ...s, age: v }))}
            options={['18+', '16–17', '13–15', '12']}
          />
          <div className="info-panel">
            <ShieldCheck size={20} />
            <h3>Discovery has room for everyone.</h3>
            <p>
              Purchases, selling, offers, and trades are restricted to adults.
              Under-18 profiles cannot message the adult example accounts. Real
              age assurance and age-appropriate moderation are production
              requirements.
            </p>
          </div>
        </div>
      )}
      {tab === 'Your recommendations' && (
        <div className="form-stack">
          <label className="check-label">
            <input
              type="checkbox"
              checked={state.personalization}
              onChange={(e) =>
                update((s) => ({ ...s, personalization: e.target.checked }))
              }
            />
            Personalize my discovery feed
          </label>
          <p>
            Likes, saves, viewed listings, selected aesthetics, and preferred
            brands can shape local rankings. Following has its own feed tab.
            Recommendations are exploratory, never a fixed style label.
          </p>
          <Link className="button secondary" to="/onboarding">
            Refine my Style DNA
            <Sparkles size={15} />
          </Link>
          <button
            className="button secondary"
            onClick={() => {
              update((s) => ({
                ...s,
                style: defaultStyle,
                likes: [],
                viewed: [],
                hidden: [],
                personalization: false,
              }))
              toast(
                'Style preferences reset. Your boards and wardrobe are still here.',
              )
            }}
          >
            Reset style preferences
          </button>
          <Link className="text-button" to="/?explore=1">
            Explore outside my usual style
            <ArrowRight size={15} />
          </Link>
        </div>
      )}
      {tab === 'Local data' && (
        <div className="info-panel">
          <h2>This preview lives here.</h2>
          <p>
            Boards, outfits, messages, listings, offers, and preferences are
            stored in this browser. They are not synced to a server or shared
            with other users. Storage can be cleared by your browser and has
            limited capacity.
          </p>
          <button className="button secondary" onClick={exportData}>
            <Download size={16} />
            Export my demo data
          </button>
          <DemoNote>
            Uploads stay in browser storage. No real identity, payment,
            location, or external account connections occur.
          </DemoNote>
        </div>
      )}
    </div>
  )
}

const plans = [
  {
    id: 'free',
    name: 'For everyone',
    price: 0,
    period: 'always',
    description: 'A place to begin, and room to keep growing.',
    features: [
      'Style discovery & your Style DNA',
      'Personalized discovery feed',
      'Basic outfit generation',
      'Marketplace & community',
      'Boards, brands & your wardrobe',
    ],
  },
  {
    id: 'premium',
    name: 'Your stylist, plus.',
    price: 7.99,
    period: '/ month',
    description: 'A little more guidance. A lot more possibility.',
    features: [
      'More outfit generations',
      'Advanced wardrobe insights',
      'Expanded piece alternatives',
      'Personalized sample sale alerts',
      'Advanced budget optimization',
    ],
  },
  {
    id: 'seller',
    name: 'Seller Pro',
    price: 14.99,
    period: '/ month',
    description: 'For a closet that’s becoming something more.',
    features: [
      'Expanded listing management',
      'Advanced seller analytics',
      'Pricing & performance insights',
      'Promotional tools',
      'Listing workflow support',
    ],
  },
]
const packages = [
  { id: 'outfit-package', name: 'Personalized outfit package', price: 9.99 },
  { id: 'wardrobe-plan', name: 'Complete wardrobe plan', price: 24.99 },
  {
    id: 'occasion-package',
    name: 'Special occasion outfit package',
    price: 14.99,
  },
]
export function Pricing() {
  return (
    <div className="page">
      <PageHeading
        eyebrow="GOOD STYLE SHOULD BE WITHIN REACH."
        title="A little help. On your terms."
        description="Start for free. Go further when it feels right."
      />
      <div className="pricing-grid">
        {plans.map((p, i) => (
          <article
            className={`pricing-card ${i === 1 ? 'featured' : ''}`}
            key={p.id}
          >
            {i === 1 && (
              <span className="pricing-popular">MORE POSSIBILITIES</span>
            )}
            <span className="eyebrow">
              {i === 0
                ? 'THE EVERYDAY'
                : i === 1
                  ? 'FORM STYLIST+'
                  : 'YOUR SELLER STUDIO'}
            </span>
            <h2>{p.name}</h2>
            <p>{p.description}</p>
            <div className="plan-price">
              ${p.price.toFixed(p.price ? 2 : 0)}
              <span>{p.period}</span>
            </div>
            <Link
              className={`button ${i === 1 ? '' : 'secondary'}`}
              to={p.price ? `/checkout?plan=${p.id}` : '/onboarding'}
            >
              {p.price ? 'Try the demo checkout' : 'Find your style'}
              <ArrowRight size={16} />
            </Link>
            <ul>
              {p.features.map((f) => (
                <li key={f}>
                  <Check size={15} />
                  {f}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="section-heading">
        <h2>Just the help you need.</h2>
        <span className="small muted">One-time styling packages</span>
      </div>
      <div className="package-grid">
        {packages.map((p) => (
          <Link
            className="package-card"
            to={`/checkout?plan=${p.id}`}
            key={p.id}
          >
            <Sparkles size={21} strokeWidth={1.2} />
            <h3>{p.name}</h3>
            <strong>${p.price}</strong>
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </div>
      <div className="fee-explainer">
        <h2>Clear fees. No surprises.</h2>
        <p>
          Proposed marketplace commission: 6% of completed sales. Illustrative
          payment processing: 2.9% + $0.30. Shipping is shown separately.
          Protected trades demonstrate a $5 service fee, $10 inspection, and $8
          shipping per party. Promoted and affiliate placements would be
          disclosed.
        </p>
        <DemoNote>
          All prices are initial business hypotheses. Every checkout is
          simulated, with no billing, subscription, or payment details
          collected.
        </DemoNote>
      </div>
    </div>
  )
}

export function Checkout() {
  const [params] = useSearchParams()
  const { state, update, money, toast } = useStore()
  const [complete, setComplete] = useState(false)
  const [consent, setConsent] = useState(false)
  const item = state.listings.find((x) => x.id === params.get('item'))
  const offer = state.offers.find(
    (x) =>
      x.id === params.get('offer') &&
      x.status === 'Accepted' &&
      x.item === item?.id,
  )
  const plan = [...plans, ...packages].find((x) => x.id === params.get('plan'))
  const title = item?.name || plan?.name || 'Your next step'
  const amount = offer?.amount ?? item?.price ?? plan?.price ?? 0
  const shipping = item ? 8 : 0
  const total = amount + shipping
  const navigate = useNavigate()
  if(!complete && ((params.has('item') && params.has('plan')) || (params.has('offer') && (!offer || offer.saleCompleted)) || item?.sold || (item?.owned && (!offer || offer.from==='me')) || (item?.purchasesEnabled===false && !offer))) {
    return <Empty title="This checkout is unavailable." description="The listing may have sold, or the selected offer is no longer valid."><Link className="button" to="/marketplace">Return to marketplace</Link></Empty>
  }
  if (!item && !plan)
    return (
      <Empty
        title="Nothing to check out, yet."
        description="Choose a piece or a little extra styling help."
      >
        <Link to="/pricing">Explore membership</Link>
      </Empty>
    )
  return (
    <div className="page checkout-page">
      {complete ? (
        <div className="checkout-success">
          <span className="success-icon">
            <Check size={32} />
          </span>
          <div className="eyebrow">A PREVIEW OF WHAT’S POSSIBLE</div>
          <h1>
            You’re in good <em>form.</em>
          </h1>
          <p>
            Your simulated {item ? 'purchase' : 'plan selection'} is complete.
            No payment was taken{plan && ' and no subscription was started'}.
          </p>
          <Link className="button" to={item ? '/profile' : '/stylist'}>
            {item ? 'Back to your profile' : 'Make something yours'}
            <ArrowRight size={16} />
          </Link>
          <DemoNote>
            Saved locally so you can review your demo journey.
          </DemoNote>
        </div>
      ) : (
        <>
          <PageHeading
            eyebrow="A CLEAR PICTURE BEFORE YOU COMMIT."
            title="One last look."
          />
          <div className="checkout-layout">
            <div>
              <div className="info-strip">
                <ShieldCheck size={19} />
                <span>{item?.owned?'Buyer preview · Confirm a sale on behalf of the demo buyer.':'Simulated checkout · Nothing will be charged.'}</span>
              </div>
              {item && (
                <img
                  className="checkout-photo"
                  src={item.image}
                  alt={item.name}
                />
              )}
              <h2>{title}</h2>
              <p className="muted">
                {item
                  ? `${item.brand} · ${item.size} · ${item.condition}`
                  : 'A demonstration of our proposed paid styling experience.'}
              </p>
              <label className="check-label">
                <input
                  required
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                I understand this is a local demonstration with no real purchase
                or subscription.
              </label>
              <p className="small muted">
                No card, address, or identity information is requested.
              </p>
            </div>
            <div className="order-summary">
              <span className="eyebrow">THE DETAILS</span>
              <h2>
                {item
                  ? 'Your piece. Your total.'
                  : 'A little more possibility.'}
              </h2>
              <div className="fee-breakdown">
                <span>{item ? 'Item subtotal' : 'Plan / package'}</span>
                <strong>{money(amount)}</strong>
                <span>Sample shipping</span>
                <strong>{money(shipping)}</strong>
                <span>Tax</span>
                <strong>Not calculated in demo</strong>
                <span className="summary-total">Demo total</span>
                <strong className="summary-total">{money(total)}</strong>
              </div>
              {item && (
                <p className="small muted">
                  Seller fees (not added to your total): proposed 6% commission{' '}
                  {money(amount * 0.06)} and illustrative processing{' '}
                  {money(amount * 0.029 + 0.3)}.
                </p>
              )}
              {plan && 'period' in plan && plan.price > 0 && (
                <p className="small muted">
                  Proposed monthly price. This demo creates no recurring billing
                  or subscription agreement.
                </p>
              )}
              <button
                className="button full"
                disabled={!consent}
                onClick={() => {
                  if (state.age !== '18+') {
                    toast('Checkout is restricted to adults 18+.')
                    return
                  }
                  update((s) => ({
                    ...s,
                    listings: item ? s.listings.map(l=>l.id===item.id?{...l,sold:true,trade:false}:l) : s.listings,
                    offers: item ? s.offers.map(o=>o.item!==item.id?o:o.id===offer?.id?{...o,saleCompleted:true,history:[...o.history,'Demo checkout completed.']} : ['Pending','Countered','Accepted'].includes(o.status)?{...o,status:'Cancelled',history:[...o.history,'Closed when the item sold.']}:o) : s.offers,
                    orders: [
                      ...s.orders,
                      {
                        id: uid('order'), item:item?.id,
                        name: title,
                        amount: total,
                        date: new Date().toISOString(),
                      },
                    ],
                    membership:
                      plan?.id === 'premium'
                        ? 'Stylist+'
                        : plan?.id === 'seller'
                          ? 'Seller Pro'
                          : s.membership,
                    notifications: [
                      ...s.notifications,
                      `Demo checkout completed: ${title}. No charge.`,
                    ],
                  }))
                  setComplete(true)
                }}
              >
                <Lock size={15} />
                Complete demo checkout
                <ArrowRight size={15} />
              </button>
              <button className="text-button" onClick={() => navigate(-1)}>
                Back to browsing
              </button>
              <DemoNote>
                Business hypothesis pricing. Local demonstration only.
              </DemoNote>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export function Admin() {
  const { state, update, toast, money } = useStore()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const tabs = [
    'Overview',
    'Brand submissions',
    'Verification',
    'Listings',
    'Users',
    'Reported content',
    'Trade disputes',
    'Refunds',
    'Transactions',
  ]
  const section = (name: string) => name.toLowerCase().replaceAll(' ', '-')
  const tab =
    tabs.find((name) => section(name) === params.get('section')) ?? 'Overview'
  const latest = new Map(state.verificationRequests.map((v) => [v.item, v]))
  const pending = state.listings.filter(
    (x) =>
      !x.sold &&
      x.verified === 'Pending review' &&
      (!isMine(x) || latest.get(x.id)?.status === 'Pending review'),
  )
  const brandChange = (id: string, status: string) => {
    update((s) => ({
      ...s,
      brandRequests: s.brandRequests.map((x) =>
        x.id === id ? { ...x, status } : x,
      ),
    }))
    toast(
      `Brand review: ${status.toLowerCase()}. Product authentication is separate.`,
    )
  }
  return (
    <div className="page admin-page">
      <PageHeading
        eyebrow="FORM / OPERATIONS · SEPARATE DEMO INTERFACE"
        title="Behind the form."
        description="Every account, queue, and metric here is illustrative."
      >
        <span className="status">ADMINISTRATIVE SIMULATION</span>
      </PageHeading>
      <div className="admin-layout">
        <nav className="admin-nav" aria-label="Administrative screens">
          {tabs.map((t) => (
            <button
              className={tab === t ? 'active' : ''}
              key={t}
              aria-pressed={tab === t}
              onClick={() =>
                setParams({ section: section(t) }, { replace: true })
              }
            >
              {t}
              <span>
                {t === 'Brand submissions'
                  ? state.brandRequests.length
                  : t === 'Verification'
                    ? pending.length
                    : ''}
              </span>
            </button>
          ))}
        </nav>
        <div className="admin-content">
          {tab === 'Overview' && (
            <>
              <div className="section-heading">
                <h2>A business, in possibility.</h2>
                <span className="small muted">ILLUSTRATIVE MONTH · USD</span>
              </div>
              <div className="stat-grid">
                {[
                  ['Monthly active users', '12,840'],
                  ['Premium subscribers', '682'],
                  ['Marketplace sales volume', '$86,400'],
                  ['Estimated net revenue', '$2,353'],
                ].map(([l, v]) => (
                  <div className="stat" key={l}>
                    <span>{l}</span>
                    <strong>{v}</strong>
                    <small>Sample metric, not a forecast</small>
                  </div>
                ))}
              </div>
              <div className="revenue-chart">
                <div className="section-heading">
                  <h3>Illustrative revenue mix</h3>
                  <TrendingUp size={18} />
                </div>
                {[
                  ['Premium plans', 5449],
                  ['Platform commission', 5184],
                  ['Trading services', 1620],
                  ['Authentication', 980],
                  ['Affiliate commissions', 420],
                  ['Promoted listings', 700],
                ].map(([l, n]) => (
                  <div key={l}>
                    <span>{l}</span>
                    <div>
                      <span style={{ width: `${Number(n) / 55}%` }} />
                    </div>
                    <strong>${Number(n).toLocaleString()}</strong>
                  </div>
                ))}
              </div>
              <div className="fee-breakdown">
                <span>Total illustrative revenue</span>
                <strong>$14,353</strong>
                <span>Illustrative operating expenses</span>
                <strong>$12,000</strong>
                <span>Estimated net revenue</span>
                <strong>$2,353</strong>
              </div>
              <DemoNote>
                Revenue excludes marketplace gross sales volume to avoid double
                counting. Estimates do not represent actual revenue or
                investment projections.
              </DemoNote>
            </>
          )}
          {tab === 'Brand submissions' && (
            <>
              <h2>Names waiting to be known.</h2>
              <p className="muted">
                Duplicate checks → research → legitimacy review → decision.
                Directory approval does not authenticate products.
              </p>
              {state.brandRequests.length ? (
                state.brandRequests.map((b) => (
                  <div className="admin-queue-card" key={b.id}>
                    <div className="section-heading">
                      <h3>{b.name}</h3>
                      <span className="status">{b.status}</span>
                    </div>
                    <a href={b.website} target="_blank" rel="noreferrer">
                      {b.website}
                      <ArrowUpRight size={13} />
                    </a>
                    {b.social && (
                      <a href={b.social} target="_blank" rel="noreferrer">
                        Social profile
                        <ArrowUpRight size={13} />
                      </a>
                    )}
                    <p>{b.notes}</p>
                    <p className="small muted">
                      Duplicate detection: checked against current directory and
                      submissions. Research and legitimacy decisions are
                      simulated, not independently verified.
                    </p>
                    <div className="button-row">
                      {[
                        'Researching',
                        'Needs information',
                        'Approved',
                        'Rejected',
                      ].map((status) => (
                        <button
                          className={`button ${status === 'Approved' ? '' : 'secondary'} compact`}
                          key={status}
                          onClick={() => brandChange(b.id, status)}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <Empty
                  title="The directory has room to grow."
                  description="Suggest a missing brand to populate this queue."
                >
                  <Link to="/brands" className="button">
                    Suggest a brand
                  </Link>
                </Empty>
              )}
            </>
          )}
          {tab === 'Verification' && (
            <>
              <h2>A review, one check at a time.</h2>
              <p className="muted">
                Review outcomes below are simulated. They do not guarantee
                authenticity.
              </p>
              {pending.map((x) => {
                const high = needsPhysicalReview(x)
                const evidence = latest.get(x.id)
                return (
                  <div className="admin-queue-card" key={x.id}>
                    <div className="listing-row">
                      <img src={x.image} alt={x.name} />
                      <div>
                        <h3>{x.name}</h3>
                        <p>
                          {x.brand} · {money(x.price)} ·{' '}
                          {high
                            ? 'Stronger brand-risk review'
                            : 'Simplified photo review'}
                        </p>
                      </div>
                    </div>
                    {evidence ? (
                      <details>
                        <summary>Submitted evidence · local demo</summary>
                        <div className="evidence-grid">
                          {Object.entries(evidence.photos).map(
                            ([label, photo]) => (
                              <figure key={label}>
                                <img src={photo} alt={`${label} evidence`} />
                                <figcaption>{label}</figcaption>
                              </figure>
                            ),
                          )}
                        </div>
                        <p>Condition: {evidence.condition}</p>
                        <p>
                          Serial: {evidence.serial || 'Not supplied'} ·
                          Documentation:{' '}
                          {evidence.documentation || 'Not supplied'}
                        </p>
                      </details>
                    ) : (
                      <p className="small muted">
                        Seeded review example. No user evidence attached.
                      </p>
                    )}
                    <div className="check-list">
                      {[
                        'Seller identity (separate check)',
                        'Ownership evidence',
                        'Listing photo consistency',
                        'Condition report',
                        high
                          ? 'Professional physical authentication required'
                          : 'Risk-based review requirements',
                      ].map((t) => (
                        <p key={t}>
                          <Info size={13} />
                          {t} · simulated
                        </p>
                      ))}
                    </div>
                    <div className="button-row">
                      <button
                        className="button compact"
                        onClick={() => {
                          update((s) => ({
                            ...s,
                            verificationRequests: s.verificationRequests.map(
                              (v) =>
                                v.id === evidence?.id
                                  ? { ...v, status: 'Approved (simulated)' }
                                  : v,
                            ),
                            listings: s.listings.map((l) =>
                              l.id === x.id
                                ? {
                                    ...l,
                                    verified: high
                                      ? 'Physical review'
                                      : 'Photo reviewed',
                                  }
                                : l,
                            ),
                          }))
                          toast(
                            high
                              ? 'Simulated professional inspection approved. No real authentication occurred.'
                              : 'Simulated photo review approved. Not a guarantee of authenticity.',
                          )
                        }}
                      >
                        Simulate{' '}
                        {high ? 'physical authentication' : 'photo review'}{' '}
                        approval
                      </button>
                      <button
                        className="button secondary compact"
                        onClick={() => {
                          update((s) => ({
                            ...s,
                            verificationRequests: s.verificationRequests.map(
                              (v) =>
                                v.id === evidence?.id
                                  ? { ...v, status: 'More evidence requested' }
                                  : v,
                            ),
                            notifications: [
                              ...s.notifications,
                              `More photos requested for ${x.name}.`,
                            ],
                          }))
                          toast(
                            'Additional evidence requested. Item remains pending.',
                          )
                        }}
                      >
                        Request more evidence
                      </button>
                    </div>
                  </div>
                )
              })}
              {!pending.length && (
                <Empty
                  title="The queue is clear."
                  description="Submit a listing for a simulated review to try this workflow."
                />
              )}
            </>
          )}
          {tab === 'Listings' && (
            <>
              <div className="search-field">
                <Search size={16} />
                <input
                  aria-label="Search administrative listings"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search listings"
                />
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Piece</th>
                      <th>Seller</th>
                      <th>Price</th>
                      <th>Review</th>
                      <th>Moderation</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.listings
                      .filter((x) =>
                        `${x.name} ${x.brand}`
                          .toLowerCase()
                          .includes(q.toLowerCase()),
                      )
                      .map((x) => (
                        <tr key={x.id}>
                          <td>
                            <Link to={`/item/${x.id}`}>{x.name}</Link>
                          </td>
                          <td>{x.seller}</td>
                          <td>{money(x.price)}</td>
                          <td>{x.verified}</td>
                          <td>
                            <button
                              className="text-button"
                              onClick={() => {
                                update((s) => ({
                                  ...s,
                                  reports: [
                                    ...s.reports,
                                    {
                                      id: uid('report'),
                                      target: x.id,
                                      reason: 'Listing flagged by demo admin',
                                      status: 'Open',
                                    },
                                  ],
                                }))
                                toast('Listing added to the moderation queue.')
                              }}
                            >
                              Flag
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {tab === 'Users' && (
            <>
              <h2>The example community.</h2>
              {sellers.map((s) => (
                <div className="listing-row" key={s.id}>
                  <img src={s.image} alt={s.name} />
                  <div>
                    <strong>{s.name}</strong>
                    <small>
                      @{s.handle} · Adult demo account · {s.location}
                    </small>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => {
                      update((p) => ({
                        ...p,
                        reports: [
                          ...p.reports,
                          {
                            id: uid('report'),
                            target: s.id,
                            reason: 'User account review requested',
                            status: 'Open',
                          },
                        ],
                      }))
                      toast('User flagged for local moderation review.')
                    }}
                  >
                    Flag for review
                  </button>
                </div>
              ))}
            </>
          )}
          {tab === 'Reported content' && (
            <>
              <h2>A safer community takes care.</h2>
              {state.reports.length ? (
                state.reports.map((r) => (
                  <div className="admin-queue-card" key={r.id}>
                    <h3>{r.target}</h3>
                    <p>{r.reason}</p>
                    <span className="status">{r.status}</span>
                    <div className="button-row">
                      <button
                        className="button secondary compact"
                        onClick={() =>
                          update((s) => ({
                            ...s,
                            reports: s.reports.map((x) =>
                              x.id === r.id
                                ? {
                                    ...x,
                                    status: 'Reviewed · action taken (demo)',
                                  }
                                : x,
                            ),
                          }))
                        }
                      >
                        Resolve with action
                      </button>
                      <button
                        className="text-button"
                        onClick={() =>
                          update((s) => ({
                            ...s,
                            reports: s.reports.map((x) =>
                              x.id === r.id ? { ...x, status: 'Dismissed' } : x,
                            ),
                          }))
                        }
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <Empty
                  title="No reports in this local queue."
                  description="Report a conversation or flag a listing to try moderation."
                />
              )}
            </>
          )}
          {tab === 'Trade disputes' && (
            <>
              <h2>A fair outcome, when things go wrong.</h2>
              {state.trades
                .filter((t) => t.status !== 'Active')
                .map((t) => (
                  <div className="admin-queue-card" key={t.id}>
                    <strong>{t.id}</strong>
                    <p>{t.status}</p>
                    <Link className="text-button" to="/trades">
                      Review exchange & return workflow
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ))}
              <Link className="button secondary" to="/trades">
                Simulate a failed inspection
              </Link>
            </>
          )}
          {tab === 'Refunds' && (
            <>
              <h2>Returns & applicable refunds.</h2>
              <p>
                No funds are held. Failed inspections create a local return and
                refund scenario.
              </p>
              {state.trades
                .filter((t) => /refund/i.test(t.status))
                .map((t) => (
                  <div className="admin-queue-card" key={t.id}>
                    <strong>{t.id}</strong>
                    <p>{t.status}</p>
                    <Link to="/trades">
                      Complete demo return workflow
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                ))}
            </>
          )}
          {tab === 'Transactions' && (
            <>
              <h2>Activity, in preview.</h2>
              {state.orders.length ? (
                state.orders.map((o) => (
                  <div className="listing-row" key={o.id}>
                    <Check size={21} />
                    <div>
                      <strong>{o.name}</strong>
                      <small>
                        {new Date(o.date).toLocaleString()} · No charge
                      </small>
                    </div>
                    <b>{money(o.amount)}</b>
                  </div>
                ))
              ) : (
                <Empty
                  title="No simulated checkouts yet."
                  description="Try a membership or item checkout to see it recorded here."
                >
                  <Link to="/pricing">Explore plans</Link>
                </Empty>
              )}
            </>
          )}
        </div>
      </div>
      <DemoNote>
        This interface has no real administrative privileges, authentication, or
        server connection.
      </DemoNote>
    </div>
  )
}
