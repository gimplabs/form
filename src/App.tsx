import { lazy, Suspense, useEffect } from 'react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import {
  Check,
  Compass,
  MessageCircle,
  Plus,
  Search,
  Settings2,
  User,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { config } from './config'
import { StoreProvider } from './StoreProvider'
import { useStore } from './store'
import { Header } from './Header'
import { Discover } from './pages/Discover'
const Marketplace = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.Marketplace })),
)
const ProductDetail = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.ProductDetail })),
)
const Sell = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.Sell })),
)
const SellerDashboard = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.SellerDashboard })),
)
const Offers = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.Offers })),
)
const Trades = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.Trades })),
)
const Verification = lazy(() =>
  import('./pages/Shopping').then((m) => ({ default: m.Verification })),
)
const Stylist = lazy(() =>
  import('./pages/Style').then((m) => ({ default: m.Stylist })),
)
const Onboarding = lazy(() =>
  import('./pages/Style').then((m) => ({ default: m.Onboarding })),
)
const Wardrobe = lazy(() =>
  import('./pages/Style').then((m) => ({ default: m.Wardrobe })),
)
const Boards = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.Boards })),
)
const BoardDetail = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.BoardDetail })),
)
const Community = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.Community })),
)
const PostDetail = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.PostDetail })),
)
const Profile = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.Profile })),
)
const Brands = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.Brands })),
)
const BrandDetail = lazy(() =>
  import('./pages/Social').then((m) => ({ default: m.BrandDetail })),
)
const Messages = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Messages })),
)
const Thrift = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Thrift })),
)
const Discounts = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Discounts })),
)
const Settings = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Settings })),
)
const Pricing = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Pricing })),
)
const Checkout = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Checkout })),
)
const Admin = lazy(() =>
  import('./pages/More').then((m) => ({ default: m.Admin })),
)

const year = new Date().getFullYear()
function Shell() {
  const { state, notice } = useStore()
  const location = useLocation()
  const reduced = useReducedMotion()
  useEffect(() => {
    window.scrollTo(0, 0)
    const page = location.pathname.split('/')[1]
    document.title =
      (page ? page.charAt(0).toUpperCase() + page.slice(1) + ' · ' : '') +
      config.name +
      ' — Find your own form'
  }, [location.pathname])
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header key={location.pathname} />
      <main id="main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={reduced ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <Suspense
              fallback={
                <div className="page route-loading" role="status">
                  <span />
                  Finding your form…
                </div>
              }
            >
              <Routes location={location}>
                  <Route path="/" element={<Discover />} />
                  <Route path="/marketplace" element={<Marketplace />} />
                  <Route path="/item/:id" element={<ProductDetail />} />
                  <Route path="/stylist" element={<Stylist />} />
                  <Route path="/onboarding" element={<Onboarding />} />
                  <Route path="/wardrobe" element={<Wardrobe />} />
                  <Route path="/community" element={<Community />} />
                  <Route path="/post/:id" element={<PostDetail />} />
                  <Route path="/profile/:id?" element={<Profile />} />
                  <Route path="/boards" element={<Boards />} />
                  <Route path="/board/:id" element={<BoardDetail />} />
                  <Route path="/brands" element={<Brands />} />
                  <Route path="/brand/:name" element={<BrandDetail />} />
                  <Route path="/sell" element={<Sell />} />
                  <Route path="/seller" element={<SellerDashboard />} />
                  <Route path="/offers" element={<Offers />} />
                  <Route path="/trades" element={<Trades />} />
                  <Route path="/verification" element={<Verification />} />
                  <Route path="/messages" element={<Messages />} />
                  <Route path="/thrift" element={<Thrift />} />
                  <Route path="/discounts" element={<Discounts />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route
                    path="*"
                    element={
                      <div className="empty">
                        <h1>This page is out exploring.</h1>
                        <Link className="button" to="/">
                          Back to Discover
                        </Link>
                      </div>
                    }
                  />
              </Routes>
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="site-footer">
        <div>
          <Link className="footer-wordmark" to="/">
            {config.name}✳
          </Link>
          <span>{config.tagline}</span>
        </div>
        <nav aria-label="Footer navigation">
          <Link to="/brands">Explore brands</Link>
          <Link to="/discounts">Good deals</Link>
          <Link to="/wardrobe">My wardrobe</Link>
          <Link to="/seller">Seller studio</Link>
          <Link to="/trades">Protected trades</Link>
          <Link to="/pricing">Membership</Link>
          <Link to="/settings">
            <Settings2 size={13} />
            Settings
          </Link>
          <Link to="/admin">Demo admin</Link>
        </nav>
        <div className="footer-fine">
          <span>
            © {year} {config.name} Studio. An interactive concept.
          </span>
          <span>Demonstration imagery & inventory. No real payments.</span>
          <span>
            {state.currency} · {state.region}
          </span>
        </div>
      </footer>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <NavLink to="/" end>
          <Compass size={21} />
          <span>Discover</span>
        </NavLink>
        <NavLink to="/marketplace">
          <Search size={21} />
          <span>Search</span>
        </NavLink>
        <NavLink to="/sell">
          <Plus size={23} />
          <span>Create</span>
        </NavLink>
        <NavLink to="/messages">
          <MessageCircle size={21} />
          <span>Inbox</span>
        </NavLink>
        <NavLink to="/profile">
          <User size={21} />
          <span>Profile</span>
        </NavLink>
      </nav>
      <AnimatePresence>
        {notice && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            <Check size={16} />
            {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Shell />
      </StoreProvider>
    </BrowserRouter>
  )
}
