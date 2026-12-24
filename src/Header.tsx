import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { config } from './config'
import { useStore } from './store'
import { allFilters, getFeed, href, isPost, title } from './feed'
import './header.css'

const nav = [
  ['Discover', '/'],
  ['Marketplace', '/marketplace'],
  ['AI Stylist', '/stylist'],
  ['Community', '/community'],
  ['Thrift', '/thrift'],
]
const mobileNav = [
  ...nav,
  ['Style DNA', '/onboarding'],
  ['Saved boards', '/boards'],
  ['Wardrobe', '/wardrobe'],
  ['Brands', '/brands'],
  ['Price drops', '/discounts'],
  ['Offers', '/offers'],
  ['Protected trades', '/trades'],
  ['Seller studio', '/seller'],
  ['Membership', '/pricing'],
  ['Settings', '/settings'],
  ['Demo admin', '/admin'],
]
type Panel = 'menu' | 'notifications' | 'search' | null

export function Header() {
  const { state, update, money } = useStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [panel, setPanel] = useState<Panel>(null)
  const [search, setSearch] = useState('')
  const header = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const query = search.trim()
  const suffix = '?q=' + encodeURIComponent(query)
  const inMarket = location.pathname === '/marketplace'
  const results =
    panel === 'search' && query
      ? getFeed(state, 'For you', {
          ...allFilters,
          query,
          content: inMarket ? 'Listings' : 'All',
        }).slice(0, 5)
      : []
  const openSearch = () => {
    setPanel('search')
    requestAnimationFrame(() => input.current?.focus())
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setPanel(null)
        if (document.activeElement === input.current) input.current?.blur()
      }
      if (
        e.key !== '/' ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector('[aria-modal="true"],dialog[open]')
      )
        return
      if (
        e.target instanceof HTMLElement &&
        (e.target.matches('input,textarea,select') ||
          e.target.isContentEditable)
      )
        return
      e.preventDefault()
      openSearch()
    }
    const outside = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target))
        setPanel(null)
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  const menu = panel === 'menu'
  const notifications = panel === 'notifications'
  return (
    <header
      className="site-header"
      ref={header}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a')) {
          setPanel(null)
          setSearch('')
          if (
            event.target.closest(
              '.wordmark,.desktop-nav,.mobile-menu,.search-hits',
            )
          )
            window.scrollTo(0, 0)
        }
      }}
    >
      <Link to="/" className="wordmark" aria-label={config.name + ' home'}>
        {config.name}
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          aria-hidden="true"
          stroke="currentColor"
          strokeWidth="3.4"
        >
          <path d="M12 0v24M0 12h24M3.51 3.51l16.98 16.98m0-16.98L3.51 20.49" />
        </svg>
      </Link>
      <nav className="desktop-nav" aria-label="Main navigation">
        {nav.map(([name, to]) => (
          <NavLink key={to} to={to} end={to === '/'}>
            {name === 'AI Stylist' && <Sparkles size={16} strokeWidth={1.7} />}
            {name}
          </NavLink>
        ))}
      </nav>
      <button
        className="icon-button search-trigger"
        aria-label="Open search"
        aria-expanded={panel === 'search'}
        onClick={openSearch}
      >
        <Search size={21} />
      </button>
      <form
        role="search"
        className={'header-search' + (panel === 'search' ? ' expanded' : '')}
        onSubmit={(e) => {
          e.preventDefault()
          if (!query) return
          navigate((inMarket ? '/marketplace' : '/') + suffix)
          setPanel(null)
          setSearch('')
          input.current?.blur()
          window.scrollTo(0, 0)
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget))
            setPanel((p) => (p === 'search' ? null : p))
        }}
      >
        <Search size={17} />
        <input
          ref={input}
          aria-label="Search fashion"
          autoComplete="off"
          maxLength={100}
          placeholder={
            inMarket ? 'Search the marketplace' : 'Search looks, brands, pieces'
          }
          value={search}
          onFocus={() => setPanel('search')}
          onChange={(e) => {
            setPanel('search')
            setSearch(e.target.value)
          }}
        />
        {query || panel === 'search' ? (
          <button
            type="button"
            className="close-search"
            aria-label="Close search"
            onClick={() => {
              setSearch('')
              setPanel(null)
            }}
          >
            <X size={17} />
          </button>
        ) : (
          <kbd>/</kbd>
        )}
        {panel === 'search' && query && (
          <div className="search-hits">
            {results.map(({ entry }) => (
              <Link key={entry.id} to={href(entry)}>
                <img src={entry.image} alt="" />
                <span>
                  <strong>{title(entry)}</strong>
                  <small>
                    {isPost(entry)
                      ? entry.aesthetic
                      : entry.brand + ' · ' + money(entry.price)}
                  </small>
                </span>
                <ArrowUpRight size={15} />
              </Link>
            ))}
            {!results.length && (
              <p>No {inMarket ? 'pieces' : 'looks or pieces'} found.</p>
            )}
            <Link to={'/' + suffix}>
              <Search size={16} />
              Search Discover <ArrowUpRight size={15} />
            </Link>
            <Link to={'/marketplace' + suffix}>
              <Search size={16} />
              Search Marketplace <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
      </form>
      <div className="header-actions">
        <Link className="sell-button" to="/sell">
          <Plus size={16} />
          Sell
        </Link>
        <Link
          className="icon-button desktop-icon"
          to="/messages"
          aria-label="Messages"
        >
          <MessageCircle size={21} strokeWidth={1.75} />
        </Link>
        <div className="notification-wrap">
          <button
            type="button"
            className="icon-button"
            aria-expanded={notifications}
            aria-label="Notifications"
            onClick={() => {
              setPanel(notifications ? null : 'notifications')
              if (
                !notifications &&
                state.notifications.length > state.readUntil
              )
                update((s) => ({ ...s, readUntil: s.notifications.length }))
            }}
          >
            <Bell size={21} strokeWidth={1.75} />
            {state.notifications.length > state.readUntil && (
              <span className="notification-dot" />
            )}
          </button>
          {notifications && (
            <div className="dropdown notifications">
              <strong>Notifications</strong>
              {state.notifications
                .slice(-6)
                .reverse()
                .map((n, i) => (
                  <p key={i}>
                    <span className="tiny-dot" />
                    {n}
                  </p>
                ))}
              <Link to="/offers">
                View offers <ArrowUpRight size={14} />
              </Link>
            </div>
          )}
        </div>
        <Link className="icon-button" to="/boards" aria-label="Saved boards">
          <Bookmark size={21} strokeWidth={1.75} />
        </Link>
        <Link to="/profile" className="header-avatar" aria-label="My profile">
          <img src={state.profile.image || '/images/street-12.jpg'} alt="" />
        </Link>
        <button
          className="icon-button mobile-menu-button"
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          onClick={() => setPanel(menu ? null : 'menu')}
        >
          {menu ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {menu && (
        <nav className="mobile-menu" aria-label="More navigation">
          {mobileNav.map(([name, to]) => (
            <Link key={to} to={to}>
              {name}
              <ArrowUpRight size={16} />
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
