# FORM — fashion discovery & secondhand marketplace

A responsive, locally running React website that combines editorial fashion discovery, a structured resale marketplace, community, and a visual outfit builder. FORM is a configurable working name. This is an interactive prototype, not a live marketplace.

Working with friends? See [Working together on FORM](CONTRIBUTING.md) for setup, a suggested split of the screens, and how to combine changes.

## iPhone UI

The [FORM mobile preview](mobile/README.md) is a separate Expo app in `mobile/`. It shares this project's sample catalog and photos. For a live phone preview on desktop, run `cd mobile`, `npm ci`, then `npm run web`.

## Run the website

Requirements: a supported Node version (tested with Node 24.22.1) and npm. Vite's current documented minimum is Node 20.19+ or 22.12+; use a maintained release that satisfies the installed dependencies.

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:5173/**. The development server binds to the local machine only. No environment variables or API keys are needed.

```sh
npm run build       # TypeScript check and optimized production bundle
npm run preview     # Serve the production build (usually port 4173)
npm run lint
npm run test:e2e
npm run check:a11y
npm run check:preview
```

For browser checks, first run `npx playwright install chromium`. Playwright starts or reuses the local server at port 5173. The preview and accessibility scripts expect a running server. Set `FORM_PREVIEW_URL` to a running local preview URL to run all three checks against the production build.

## Technical feasibility

The initial workspace was empty. This project was created in its own `form` subdirectory so unrelated files remain untouched. The supplied stack works together: React 19, TypeScript 7, Vite 8, Tailwind 4 with its Vite plugin, React Router 7, Lucide, and Framer Motion. Exact resolved versions are recorded in `package-lock.json`. Node and dependency compatibility were checked through installation, compilation, the production build, and browser execution.

The visual application and single-browser interactions are feasible without a backend. Production marketplace custody, authentication, multiuser messaging, real recommendation inference, external account imports, billing, and protected trade fulfillment require substantial services and operating arrangements. No assumptions about access to another marketplace's inventory or user data are built into the preview.

## Implemented screens and local behavior

- **Discover `/`** mixes looks and available pieces in a responsive grid. Search by title, brand, creator or tagged garment. Combine feed tabs with aesthetic, category, color, content and price filters. The grid loads 25 entries at a time. Opening a card and using Back restores its position. Likes and saves inform subsequent visits without rearranging the current grid. Use the card menu for recommendation details, reporting, sharing and styling. Filters can restore hidden picks or show less familiar styles.
- **Marketplace `/marketplace`**: live text search, brand/category/size/condition/color/aesthetic/location/price/review/trade filters, sorting, and structured product cards. Domestic shipping is the only demonstrated shipping mode.
- **Item `/item/:id`**: illustrative gallery, condition/measurement details, separate verification explanations, seller details, offers, save, trade, message, and sample checkout.
- **Style DNA `/onboarding`**: experience questions; like/pass/skip visual examples; brand selection; influence, link, and image references; budget, fit, color, and secondhand preferences; generated local style summary.
- **Stylist `/stylist`** builds a complete outfit within a sample budget. Start from a piece, board or post. Keep tagged items, try alternatives, include wardrobe items, set a palette or occasion, and replace pieces. The builder retains the chosen reference on saved outfits and credits the creator on remixes. Reducing the budget below the selection total pauses saving and sharing until the outfit fits. References use tags. Check sizes and availability individually.
- **Wardrobe `/wardrobe`**: image uploads, category/brand/color/size/condition/notes, removal, category filters, saved outfits, and a category-coverage “What am I missing?” analysis.
- **Community `/community`, posts `/post/:id`, profiles `/profile/:id?`**: local outfit publishing, tags entered with captions, likes, follows, comments, reposts, related illustrative pieces, profile editing, listings, trade closets, collections, and example reviews. Optional music is an external link, with no hosted commercial audio.
- **Boards `/boards`, `/board/:id`**: creation, names, privacy flags, save into boards, reorder, remove, share links, saved outfit compositions, and use board inspiration in the stylist. Privacy flags demonstrate UI behavior; they are not server authorization.
- **Brands `/brands`, `/brand/:name`**: searchable directory, aesthetic filtering, follows, official links, related labels, missing-brand submission, normalized duplicate detection, review states, and approved directory entries.
- **Sell `/sell`, studio `/seller`, offers `/offers`**: local listing publication, measurements, condition, price, purchase/offer/trade preferences, template description suggestions, seller metrics, incoming sample offers, accept/decline/counter/cancel/history/expiration, and proposed fee estimates.
- **Verification `/verification`**: separate identity, ownership, photo, condition, physical-authentication, and trade-eligibility concepts; four required evidence images; optional serial/documentation descriptions; risk-based review requirements. The administrative review is simulated and cannot establish authenticity.
- **Trades `/trades`**: two-sided eligible-item proposals, multiple items, optional cash, disclosed hypothetical fees, accept/counter/decline, sequential simulated shipping/inspection/exchange/completion, failed-inspection returns and applicable refund states, and reviews only after completion.
- **Inbox `/messages`**: five seeded conversations, new-seller routing, conversation search, persistent local messages, image attachments, message timestamps, pattern-based personal-information blocking, reporting, and blocking. Under-18 demo accounts cannot message adult example accounts.
- **Thrift `/thrift`**: fictional neighborhood shops, illustrated interactive map, a persistent checklist, manual category sourcing guides, image references, and community finds. No actual shop or item availability is claimed.
- **Discounts `/discounts`**: ten illustrative price drops, clearly marked historical sample values, and an example alert preference. No background monitoring runs.
- **Settings `/settings`**: conceptual external account integrations, manual URL/image imports, supported JSON reference-link imports, favorite brands via onboarding, sample currencies, region/language/sizing preferences, age-group controls, personalization/reset, and data export. Language and sizing preferences are stored; interface translation and brand-specific conversions are not implemented.
- **Pricing `/pricing`, checkout `/checkout`**: proposed free/Stylist+/Seller Pro tiers, one-time packages, item and accepted-offer checkouts, detailed hypothetical fee breakdowns, consent, local checkout records, and demo membership state.
- **Admin `/admin`**: illustrative revenue/expense metrics, user/listing flags, brand reviews, verification approvals/evidence requests, reports, trade disputes, refunds, and simulated checkout records.

## Demonstration content

The demo starts with **57 listings and 20 posts with tagged outfits**. It also includes 20 brand profiles, 10 sellers, 10 boards, 5 trade scenarios, 5 offer negotiations, 5 conversations, and 10 sample price reductions. Aesthetics range from minimalism and workwear to archive, Japanese streetwear, avant-garde, underground, grunge, Y2K, vintage Americana, punk, gothic, gorpcore, techwear and skater.

The catalog uses 57 product images and 12 looks from `public/collection`. These are illustrative assets with fictional inventory and member identities. The project has no separate source or license manifest for that collection. Confirm usage rights before publishing it. The additional photographs under `public/images` have [Unsplash credits](public/images/credits.json) and an [Unsplash license](https://unsplash.com/license). Fonts are served locally with licenses for [Instrument Sans](public/fonts/Instrument-Sans-OFL.txt), [Instrument Serif](public/fonts/Instrument-Serif-OFL.txt) and [DM Sans](public/fonts/OFL.txt).

## Architecture

```text
src/
  App.tsx              Router, responsive shell, route loading
  Header.tsx           Navigation, search suggestions and notifications
  config.ts            Temporary brand and sample currency configuration
  data.ts              Typed synthetic ecosystem and seeded scenarios
  store.ts             Types, initial state, catalog migration and image reader
  StoreProvider.tsx    State updates, browser persistence, currency and notices
  feed.ts              Discovery filters, search and recommendation scoring
  logic.ts             Risk-based trade eligibility
  components.tsx       Reusable cards, dialogs, uploads, fields, saving
  pages/
    Discover.tsx       Feed controls, grid layout and return navigation
    Shopping.tsx       Marketplace, sellers, offers, trades, verification
    Style.tsx          Style DNA, visual fit builder, wardrobe
    stylistLogic.ts    Outfit selection, matching and budget checks
    TradeFlow.tsx      Protected trade simulation
    Social.tsx         Community, profiles, boards, brand directory
    More.tsx           Inbox, thrift, settings, pricing, checkout, admin
  index.css            Tailwind entry and editorial responsive design system
tests/                 Browser tests of the main user journeys
scripts/               Asset download, route/screenshots and accessibility checks
screenshots/           Local captures generated by npm run check:preview
```

Routes outside discovery load in separate chunks. Native controls, focus-visible styles, modal focus trapping and Escape, keyboard navigation, readable contrast, reduced-motion preferences, useful empty/error states, and responsive bottom navigation are included. The `/` keyboard shortcut focuses desktop search. Local images and fonts allow the website itself to work without third-party asset requests after installation.

## Persistence and simulation boundaries

Data uses `localStorage` key `form-prototype-v1`. It persists across reloads in the same browser and origin. It is not synced, encrypted, authenticated, or a production database. Opening a share link in another browser will not transfer custom content. Seed boards and public/private settings are examples within one local account. To reset the entire demo, use browser developer tools to remove this storage key; Settings also offers a narrower preference reset and a data export.

On first load with the older 42-item catalog, the app recognizes the previous demo image paths and refreshes the sample listings, tagged looks and starter wardrobe photos. It retains personal listings, uploads, transaction states and board references.

Uploads are limited to 4 MB per source file. The browser resizes photos to a maximum side of 1,152 pixels and stores WebP data URLs. Several uploads may exhaust browser storage. If saving fails, export the current data before leaving the page. Submitted evidence and condition notes stay in the local demo review queue.

The stylist uses category, owned-piece priority, aesthetic and brand preference scores with budget constraints. It is not an AI model, image recognizer, counterfeit detector, or exact-size sourcing service. Generated explanatory text is templated. Suggested prices and price drops are samples. No unsupported savings against a supposed designer retail price are claimed.

All seller reviews, verification outcomes, transaction statuses, metrics, distances, and fees are demonstrations. Checkout never collects card details, initiates a payment, reserves funds, opens a subscription, purchases a piece, or creates a real shipment. No external passwords, account OAuth flows, GPS, hosted music playback, unauthorized scraping, or platform API calls are used.

The age selector is a demonstration control, not age verification. Transactions are gated to the adult demo mode and adult-to-minor messaging is disabled. Personal-information detection uses basic local patterns and cannot provide production safety guarantees, particularly for image attachments.

## External APIs, licensing, and operational dependencies

- **Pinterest** has an official API, but use is subject to approval, access tiers, scopes, user consent, and rate limits. Relevant official documentation: [access tiers](https://developers.pinterest.com/docs/key-concepts/access-tiers/), [authentication](https://developer.pinterest.com/docs/getting-started/set-up-authentication-and-authorization/), [rate limits](https://developer.pinterest.com/docs/reference/rate-limits/). Availability of an endpoint does not grant permission to use imported data for AI recommendations.
- **Grailed, Depop, SSENSE and other retailers**: required saved-item and preference API access has not been established. Integrations remain conceptual. Obtain written authorization or partnerships and review platform terms before implementing import or monitoring. Manual user-provided links and images are the functional alternatives here.
- **Styling AI**: a production integration needs a contracted provider, privacy/retention rules, rights to inputs and training/inference use, content safeguards, accuracy evaluation, and latency/cost controls. Brand suggestions must not become counterfeit sourcing.
- **Images and music**: retain appropriate licenses/releases for commercial production, user-upload rights and takedown processes. External song links do not authorize hosting or commercial playback. Live inventory needs accurate licensed item photos, not these illustrative assets.
- **Money and trades**: payment marketplace onboarding, payout controls, identity/age assurance, tax calculation, chargeback/dispute/refund policy, professional authentication partnerships, carriers, warehousing/custody, insurance, consumer protection, and jurisdictional review are independent production dependencies.
- **Discount monitoring**: design an authorized feed adapter → normalized products/price history → scheduled changes → preference matching → deduplicated alerts. Preserve source timestamps, currency and retailer terms; separate affiliate/promoted results. Do not substitute unauthorized scraping for missing API access.
- **International**: replace fixed sample rates with a permitted provider and timestamped conversion; add actual translation catalogs, locale formatting, local size mappings, regional eligibility and tax/shipping logic.

## Validation and remaining risks

The 15 Playwright journeys cover catalog upgrades, personal board saves, discovery ranking and pagination, combined filters, hidden picks, mobile search, recommendation settings, onboarding, budget changes, outfit sharing, seller evidence, trading, social actions, brand approval, demo checkout, messaging restrictions and currency preferences. The preview check captures principal screens and fails on broken images, horizontal overflow or browser errors across 26 routes at desktop and phone widths. The accessibility check runs axe on those routes plus the filter dialog, board picker and search suggestions. Manual screen-reader and usability testing still matters.

Remaining production risks include single-browser data integrity, no true multiuser permissions, no server-side validation/authentication, upload quotas, incomplete localization/size conversion, limited rule-based recommendations, illustrative imagery rather than exact inventory, limited mobile/assistive-technology test coverage, and uncontracted integration/fulfillment services. The admin interface must never be exposed with real data without authentication and role-based authorization.

## Recommended roadmap

1. Validate the discovery → Style DNA → wardrobe → outfit → save loop with target users; refine photography and styling quality.
2. Introduce authenticated accounts, a typed API, transactional database, upload/object storage, consent, account recovery, real permissions, audit logs and age-appropriate safety controls.
3. Build licensed inventory/import adapters and evaluate real styling inference with clear uncertainty, attribution, size matching, and human feedback.
4. Pilot adult-only listings/offers/messaging with moderation and accurate inventory; add payments only after operational and policy dependencies are settled.
5. Partner with professional authenticators and logistics operators before launching protected exchanges or custody services.
6. Validate paid-plan limits and unit economics; then add authorized monitoring, production analytics, localization, and regional expansion.

Stack reference: [Vite getting started](https://vite.dev/guide/).
