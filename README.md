# Sweet Crumbs Bakery

A frontend-only bakery e-commerce demonstration built with **React 18 + Vite 6 + Tailwind CSS 3**
and browser `localStorage`. There is **no backend, database, API, Firebase, server, or real payment
processing** — all data lives in this browser under `sc.v1.*` keys.

> **Demo only:** accounts, orders, products, reviews and messages are stored locally in your browser
> and nothing is sent to a real bakery. Passwords are hashed with a documented non-cryptographic demo
> function and are **not** secure for real-world use. The admin area is a frontend demonstration, not
> real authorization. Online payment is disabled; Cash on Delivery is the only demo payment method
> and no money changes hands.

## Quick start

Requires Node.js 22.x (tested with v22.14.0) and npm 10+.

```powershell
npm install
npm run dev       # Vite dev server at http://localhost:5173
npm test          # Node built-in unit tests (node --test tests/unit/*.test.js)
npm run build     # Production build (dist/) — phase gate
npm run preview   # Serve the production build locally
```

No environment variables, API keys, `.env` files, or external services are needed. Fonts
(Playfair Display for headings, Poppins for body) and all SVG artwork are bundled locally.

## Demo credentials

| Role     | Email                       | Password   | Notes                                                    |
| -------- | --------------------------- | ---------- | -------------------------------------------------------- |
| Admin    | `admin@sweetcrumbs.example` | `Admin@123`| Admin panel at `/admin/login` → `/admin/dashboard`       |
| Customer | `ayesha@example.com`        | `Demo@123` | 2 seeded orders (Delivered, Preparing)                   |
| Customer | `hamza@example.com`         | `Demo@123` | 2 seeded orders (Delivered, Pending)                     |
| Customer | `sana@example.com`          | `Demo@123` | 1 seeded order (Out for Delivery)                        |

- Guest order `SC-261210-F3W8` is **not** linked to any customer account; it is visible only in the
  admin Orders page. Guest orders placed via guest checkout never appear in any customer's order
  history.
- Login, Signup and Admin Login pages include a **Fill demo credentials** button for convenience.
  Sign in as admin from `/admin/login` (customer logins cannot open `/admin/*`).
- The customer and admin sessions are tracked independently, so you can be signed in as a customer
  in the storefront and as the demo admin in the admin panel at the same time.

### Demo coupons and pricing rules

- Coupons: `SWEET10` (10% off), `BAKERY15` (15% off), `WELCOME5` (5% off). Only **one coupon** can
  be applied per order; discounts apply to the merchandise subtotal.
- Free delivery when the merchandise subtotal is **Rs. 3,000 or more before discount**. Below that,
  the delivery charge from Admin → Settings applies (seeded at **Rs. 250**).
- All money is whole PKR formatted as `Rs. 2,500`.
- Customizable cakes (Birthday, Wedding and Chocolate Cake categories) offer sizes Small (+Rs. 0),
  Medium (+Rs. 500) and Large (+Rs. 1,000), plus flavor, cream and an optional message.
- Orders use unique `SC-YYMMDD-XXXX` IDs. Order statuses are Pending, Confirmed, Preparing, Out for
  Delivery, Delivered and Cancelled. **Delivered** and **Cancelled** are terminal and cannot be
  changed further. Order status changes never decrement stock, and stock/availability changes never
  rewrite historical orders.

## Feature overview

### Storefront (customer)

- **Home** — announcement bar (`Freshly Baked Daily | Free Delivery on Orders Above Rs. 3,000`),
  hero, Shop by Category, Best Sellers, promo banner, about preview, Why Choose Us, Featured
  Products, clearly labeled sample testimonials, and a demo newsletter form.
- **Shop** — search, category, price range, rating, availability, in-stock filters, all five sorts,
  grid/list toggle, live result count, URL-driven filters (e.g. `/shop?category=cakes`, `/shop?q=...`)
  and Load More. Category aliases `cakes` and `bread` are supported.
- **Categories** — all nine seeded categories with live product counts linking to filtered shop
  results.
- **Product Details** — gallery, badges, rating, price and previous price, stock status, size /
  flavor / cream / message customization with live price, quantity clamped to stock, Add to Cart,
  Wishlist, related products and approved customer reviews. Unknown product IDs show a helpful
  not-found state.
- **Cart** — increase/decrease/remove/clear, quantity clamping at 1 and available stock, apply or
  remove one coupon (quick-fill buttons for the three demo codes), live subtotal/discount/delivery/
  grand total, invalid-line warnings when a product is deleted, hidden or out of stock, and a
  checkout block until issues are resolved.
- **Checkout** — sign in or continue as guest; signed-in customers get their profile details
  prefilled. Validates contact, address, 5-digit postal code, delivery date (today or later),
  delivery time slot and payment method. Online Payment is shown disabled with a demo notice;
  **Cash on Delivery** places the order, saves a snapshot, clears the cart and redirects to the
  confirmation page.
- **Order Success** — reload-safe confirmation at `/order-success/:orderId` showing order ID,
  status, items, delivery details, payment method, totals and a demo disclaimer. Missing order IDs
  show a helpful message.
- **Auth & Account** — signup (name, email, password strength, confirmation, case-insensitive
  duplicate email rejection), login with generic credential errors, logout, My Account profile
  editing, password change, account overview (order count, total spent excluding cancelled orders,
  wishlist count) and quick links.
- **My Orders** — only the signed-in customer's own orders, newest first, with expandable items,
  delivery details, coupon and totals.
- **Wishlist** — persisted saved products, stock/availability badges, remove, move to cart, product
  links and an empty state.
- **About**, **FAQ** (searchable, category-filtered accessible accordion), **Contact** (validated
  form saved locally with success state, settings-driven bakery details and external social links)
  and a **404 Not Found** page.

### Admin panel (`/admin/*`)

All admin routes are code-split with `React.lazy`/`Suspense` and protected by a demo-only route
guard.

- **Admin Login** (`/admin/login`) — separate demo admin session.
- **Dashboard** — totals for products, orders, customers, non-cancelled revenue, pending and
  delivered orders, recent orders, low-stock alerts (stock ≤ 5), top-selling products computed from
  non-cancelled orders, and a clearly labeled **Sample data** sales chart.
- **Products** — search/filter table, add and edit (with image upload → canvas compression to a
  bounded data URL, or local asset paths), availability toggle, delete with confirmation.
- **Categories** — add/edit modal, unique-name validation, deletion blocked while any product uses
  the category.
- **Orders** — status tabs, search, order details modal, status updates restricted to valid
  transitions (terminal states lock controls), cancel confirmation, linked customer info or guest
  label, and deep links (`/admin/orders?order=<id>`). Status changes appear immediately in the
  customer's My Orders page.
- **Customers** — customer list with order count and total spending (excluding cancelled orders),
  search, and an order-history modal with a link to all orders (`/admin/customers?customer=<id>`).
- **Inventory** — inline stock editing with status thresholds (Out of Stock at 0, Low Stock ≤ 5).
- **Offers** — create/edit/delete coupons, enable/disable toggle, expiry status, code uniqueness.
- **Reviews** — status tabs, product filter, search, approve / reject / return to pending / delete
  with confirmation. Only approved reviews are visible on product pages.
- **Settings** — bakery identity, contact details, address, opening hours, delivery charge and
  social URLs with inline validation, discard and save. Saved changes immediately drive the navbar
  logo, footer, home/about/contact/FAQ content, cart delivery totals and checkout.

### Seed data (first run)

9 categories, 16 products (including two low-stock items), 4 users (1 admin + 3 customers), 6 sample
orders (including one guest and one cancelled), 8 sample reviews (5 approved, 2 pending, 1
rejected), 3 offers, 12 months of sample chart data, 3 sample testimonials and 10 static FAQ
entries. Cart, wishlist, newsletter subscriptions and contact messages start empty.

## Local data and reset

All persistence goes through `src/utils/storage.js`; components never call `localStorage`
directly. Keys are namespaced with `sc.v1.`:

| Key                              | Contents                                                        |
| -------------------------------- | --------------------------------------------------------------- |
| `sc.v1.meta`                     | Seed/schema version and initialization metadata                 |
| `sc.v1.products`                 | Product catalog                                                 |
| `sc.v1.categories`               | Categories                                                      |
| `sc.v1.users`                    | Demo accounts (with demo password hash + salt)                  |
| `sc.v1.orders`                   | Placed and sample orders                                        |
| `sc.v1.cart`                     | Cart items and applied coupon                                   |
| `sc.v1.wishlist`                 | Saved product IDs                                               |
| `sc.v1.reviews`                  | Product reviews and moderation status                           |
| `sc.v1.offers`                   | Coupons                                                         |
| `sc.v1.settings`                 | Bakery identity, contact, hours, delivery charge, social links  |
| `sc.v1.newsletterSubscriptions`  | Newsletter email subscriptions                                  |
| `sc.v1.contactMessages`          | Contact form submissions                                        |
| `sc.v1.session`                  | Current customer and admin session IDs                          |

- **Recovery:** on every startup `initializeLocalData` seeds missing or invalid keys individually,
  never overwriting valid data. Corrupt JSON or wrong-shaped data in one key restores that key from
  seed defaults and shows a dismissible startup notice; other valid keys are preserved.
- **Unavailable storage:** if `localStorage` is unavailable, blocked or full, the app falls back to
  in-memory data for the session and shows a persistent banner. Failed writes (for example quota
  errors) leave existing data and UI state intact and report an error toast.
- **Reset to fresh demo data:** run in the browser DevTools console on the app origin, then refresh:

```js
Object.keys(localStorage)
  .filter((key) => key.startsWith('sc.v1.'))
  .forEach((key) => localStorage.removeItem(key));
location.reload();
```

Useful failure checks:

- **Corrupt one key:** `localStorage.setItem('sc.v1.products', '{bad json')` then refresh → only
  products are restored to seed defaults with a warning; the cart and other valid data survive.
- **Wrong shape:** `localStorage.setItem('sc.v1.settings', '{}')` then refresh → settings are
  restored with a warning.
- **Cart invalidation:** add an item, then set its stock to 0 or delete/hide it in admin → the cart
  line is flagged invalid, excluded from totals and checkout is blocked until removed.
- **Coupon invalidation:** apply `SWEET10`, then disable, expire or delete it in admin → the cart
  removes the coupon with a notice and recalculates totals.
- **Terminal orders:** mark an order Delivered or Cancelled in admin → status controls lock and
  further updates are rejected.

## Demo disclosures

Demo-only behavior is labeled in the UI on every sensitive surface: site-wide footer, login/signup/
account, checkout (including the disabled Online Payment option), order confirmation, admin login/
dashboard/orders/reviews, product reviews, sample testimonials, the sample sales chart, contact
form and newsletter form. The app never claims real authentication, real payment processing or real
order transmission, makes no network requests and stores no real payment data.

## Out of scope / limitations

- No backend, API, database, Firebase, server, SSR framework or real authentication/authorization.
- No real payment, card, bank or wallet data; Online Payment is intentionally unavailable.
- No real email/SMS delivery for contact, newsletter or order confirmations.
- No multi-device, cross-browser or multi-tab synchronization; data is per browser profile.
- No tax, multi-currency or live shipping-rate integration; all amounts are whole PKR.
- Stock is not decremented by orders; order history is a snapshot and does not change when products
  are later edited or deleted.

## Project structure

```text
public/assets/{images,icons}/          Local SVG artwork, product images, favicon
src/
  components/{common,layout,home,products,cart,account,admin}/
  pages/                               Storefront, auth, account and content pages
  admin/                               Admin pages (lazy-loaded)
  context/                             Toast, Data, Auth, Cart, Wishlist providers
  data/                                Seed modules (products, categories, users, orders, …)
  hooks/                               useDebouncedValue, useDocumentTitle, useShopFeedback
  routes/                              AppRoutes, AdminRoute, CustomerRoute, ScrollToTop
  utils/                               constants, helpers, storage, validation, pricing, catalog,
                                       orders, auth, image
tests/unit/                            12 Node test files covering pure utils and seed consistency
```

Pure business rules live in `src/utils/` (`pricing`, `validation`, `catalog`, `orders`, `auth`,
`helpers`, `storage`, `image`) and are covered by `npm test`; global state is provided by the five
React contexts listed above.

## Hosting and SPA fallback

`npm run build` outputs a static site in `dist/` using hash-free browser history routes. Any static
host must rewrite unknown paths to `/index.html` so deep links such as `/product/...`,
`/order-success/...` and `/admin/dashboard` work on refresh (Vite's `dev` and `preview` servers do
this automatically). Example rewrites:

- **Netlify:** `/*  /index.html  200`
- **Vercel:** `{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`
- **Nginx:** `try_files $uri $uri/ /index.html;`

No server runtime, serverless functions, or environment configuration are required.

## Testing

```powershell
npm test          # 12 test files, 99 tests (Node built-in test runner)
npm run build     # Production build verification
```

Unit tests cover local-storage seeding/recovery/quota handling, every entity and form validator,
pricing and customization math, catalog filtering/sorting, order IDs/statuses/metrics, demo auth
hashing, account flows, admin catalog rules, content/FAQ/settings consistency, helpers and seed
data.

## Specification documents

The SDD workspace lives at `C:\Users\dell\Documents\Default Project\specs\001-sweet-crumbs-bakery\`:

- [Feature specification](../../Documents/Default%20Project/specs/001-sweet-crumbs-bakery/spec.md)
- [Implementation plan](../../Documents/Default%20Project/specs/001-sweet-crumbs-bakery/plan.md)
- [Quickstart & QA checklist](../../Documents/Default%20Project/specs/001-sweet-crumbs-bakery/quickstart.md)
- Local contracts: `contracts/local-data-contracts.md`, `contracts/context-contracts.md`
