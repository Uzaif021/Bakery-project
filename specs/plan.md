# Implementation Plan: Sweet Crumbs Bakery Frontend E-Commerce Platform

**Branch**: `001-sweet-crumbs-bakery` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-sweet-crumbs-bakery/spec.md`

## Summary

Build Sweet Crumbs Bakery as a self-contained, frontend-only React single-page application with a
complete customer storefront and admin dashboard. The app uses React.js (JavaScript) with Vite,
Tailwind CSS, React Router DOM, and React Context API; all products, categories, users, orders,
cart, wishlist, reviews, offers, settings, newsletter subscriptions, and contact messages are seeded
from local JSON and persisted in browser localStorage. No Firebase, backend, database, API, or real
payment/order transmission is permitted. The implementation follows the twelve-phase workflow and
keeps business calculations (pricing, discounts, delivery, stock, order totals) in shared client
utilities so storefront and admin views stay consistent. Demo behavior is explicitly labeled
throughout.

## Technical Context

**Language/Version**: JavaScript (ES2022+/ES6+), HTML5, CSS3 on Node.js v22.14.0 (build runtime only)  
**Primary Dependencies**: React.js (functional components/hooks), React DOM, React Router DOM, Vite, Tailwind CSS, PostCSS, Autoprefixer, locally bundled Playfair Display/Poppins font packages; no UI kit or backend library  
**Storage**: Local JSON seed modules plus browser localStorage through reusable storage utilities (no database/server)  
**Testing**: Node built-in test runner (`node --test`) for pure utility/business-rule tests; manual browser end-to-end checks per phase; `npm run build` production compile gate  
**Target Platform**: Modern desktop/mobile browsers (Chrome, Edge, Firefox, Safari); responsive from 360px mobile to desktop  
**Project Type**: Single frontend SPA (no backend or server project)  
**Performance Goals**: search/filter/sort updates visible within 200 ms; core pages complete and interactive within 3 seconds when served locally; zero network/API requests at runtime  
**Constraints**: Strict frontend-only stack; no Firebase/backend/database/API/server; single-browser localStorage persistence; localStorage quota failures MUST be handled without corruption; all simulated functionality clearly labeled; PKR currency; free delivery at merchandise subtotal >= Rs. 3,000  
**Scale/Scope**: 16 seeded products, 9 canonical categories, 3 seeded demo coupons, seeded demo admin/customers/orders/reviews/chart sample data, 85 functional requirements, 12-phase delivery

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Gates derived from `.specify/memory/constitution.md` (v2.0.0, Principles I-VI):

- [x] **Stack Gate (I)**: Plan uses only HTML5/CSS3, Tailwind CSS, JavaScript (ES6+), React.js functional components/hooks, Vite, React Router DOM, and Context API, with local JSON seed data and browser localStorage. No Firebase, backend, database, API integration, server, Next.js, Vue, Angular, Bootstrap, or TypeScript.
- [x] **Architecture Gate (II)**: Components are reusable and organized under `src/components/`, `src/pages/`, `src/admin/`, `src/context/`, `src/data/`, `src/hooks/`, `src/utils/`, and `src/routes/`; auth/cart/wishlist/data state is centralized in Context providers, persisted through storage utilities, and survives refresh; data views handle loading, empty, and error states; forms validate input.
- [x] **Design Gate (III)**: UI follows the Sweet Crumbs Bakery tokens (`#6B422F`, `#F7F0E5`, `#D8B98C`, `#382B20`, `#FFFFFF`, `#E9DDCD`), Playfair Display headings, Poppins body text, rounded cards, soft shadows, hover effects, and responsive checks at 360px mobile, tablet, laptop, and desktop widths.
- [x] **Functionality Gate (IV)**: Every planned control has real local end-to-end behavior; no fake buttons or placeholder pages; demo auth/admin guards/Cash on Delivery/order simulation are clearly labeled; each user story has a test/verification path.
- [x] **Data Integrity & Demo Boundary Gate (V, NON-NEGOTIABLE)**: All data stays in local JSON + localStorage; no network/API/backend calls; reusable storage helpers validate/read/write/recover and surface quota/unavailable errors; pricing, stock, coupons, delivery, and totals come from shared client-side logic and current data; no real payment details or secrets are collected; demo auth/admin guards are not presented as real security; admin changes sync to customer views and persist.
- [x] **Delivery Gate (VI)**: Plan maps work to the twelve-phase workflow in order and includes test/verification before the next phase begins.

**Post-Design Re-check (Phase 1 artifacts)**: PASS - research decisions, data model, local-data contracts, and quickstart remain within the frontend-only localStorage architecture and use no backend/API/Firebase. No violations; Complexity Tracking is not required.

## Project Structure

### Documentation (this feature)

```text
C:\Users\dell\Documents\Default Project\specs\001-sweet-crumbs-bakery\
├── plan.md              # This file (/sp.plan command output)
├── research.md          # Phase 0 output (/sp.plan command)
├── data-model.md        # Phase 1 output (/sp.plan command)
├── quickstart.md        # Phase 1 output (/sp.plan command)
├── contracts/
│   ├── README.md                  # No HTTP API; local data + context contracts
│   ├── local-data-contracts.md    # Storage keys, schemas, helper API, seed contract
│   └── context-contracts.md       # Context provider interfaces and route guards
├── checklists/
│   └── requirements.md  # Spec quality checklist (already completed)
└── tasks.md             # Phase 2 output (/sp.tasks command - NOT created by /sp.plan)
```

### Source Code (application root, absolute path)

Application root: `C:\Users\dell\Desktop\Bakery Project` (currently empty; to be scaffolded in Phase 1)
with the spec/plan artifacts kept in `C:\Users\dell\Documents\Default Project\specs\001-sweet-crumbs-bakery\`.

```text
C:\Users\dell\Desktop\Bakery Project\
├── public\
│   └── assets\
│       ├── images\              # Locally bundled product/hero/bakery images
│       └── icons\               # Local icons/favicon
├── src\
│   ├── assets\                  # Imported local assets/fonts
│   ├── components\
│   │   ├── common\              # Button, Input, Modal, Loader, Breadcrumb, SearchBar, Toast/Notification, EmptyState, ConfirmModal, Icons, ProductImage, LoadMore, StorageBanner
│   │   ├── layout\              # Navbar, Footer, AnnouncementBar, MobileMenu, PageHeader
│   │   ├── home\                # Hero, CategorySection, BestSellers, PromoBanner, AboutPreview, WhyChooseUs, FeaturedProducts, Testimonials, Newsletter
│   │   ├── products\            # ProductCard, ProductGrid, ProductFilters, ProductSort, ProductGallery, QuickViewModal, CategoryCard
│   │   ├── cart\                # CartItem, CartSummary, CouponForm, CheckoutForm, OrderSummary
│   │   └── admin\               # AdminSidebar, AdminNavbar, DashboardCard, DataTable, ProductForm, OrderStatusBadge, SalesChart, ConfirmationModal
│   ├── pages\
│   │   ├── Home.jsx
│   │   ├── About.jsx
│   │   ├── Shop.jsx
│   │   ├── Categories.jsx
│   │   ├── ProductDetails.jsx
│   │   ├── Cart.jsx
│   │   ├── Checkout.jsx
│   │   ├── OrderSuccess.jsx
│   │   ├── Login.jsx
│   │   ├── Signup.jsx
│   │   ├── Account.jsx
│   │   ├── Orders.jsx
│   │   ├── Wishlist.jsx
│   │   ├── Contact.jsx
│   │   ├── FAQ.jsx
│   │   └── NotFound.jsx
│   ├── admin\
│   │   ├── AdminLogin.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Products.jsx
│   │   ├── ProductAdd.jsx
│   │   ├── Categories.jsx
│   │   ├── Orders.jsx
│   │   ├── Customers.jsx
│   │   ├── Inventory.jsx
│   │   ├── Offers.jsx
│   │   ├── Reviews.jsx
│   │   └── Settings.jsx
│   ├── context\
│   │   ├── AuthContext.jsx
│   │   ├── CartContext.jsx
│   │   ├── WishlistContext.jsx
│   │   ├── DataContext.jsx      # products/categories/offers/reviews/orders/settings + sync
│   │   └── ToastContext.jsx     # accessible success/error/info notifications
│   ├── data\
│   │   ├── products.js          # 16 seeded demo products
│   │   ├── categories.js        # 9 canonical categories
│   │   ├── users.js             # seeded demo admin + 3 sample customers (hashed demo credentials)
│   │   ├── reviews.js           # 8 sample demo reviews (approved/pending/rejected)
│   │   ├── offers.js            # SWEET10, BAKERY15, WELCOME5
│   │   ├── settings.js          # default bakery settings
│   │   ├── orders.js            # 6 sample demo orders built via pricing helpers
│   │   ├── sales.js             # clearly labeled sample chart data
│   │   ├── testimonials.js      # sample testimonials
│   │   └── faq.js               # static FAQ entries
│   ├── hooks\
│   │   ├── useDebouncedValue.js
│   │   └── useDocumentTitle.js
│   ├── routes\
│   │   ├── AppRoutes.jsx
│   │   ├── AdminRoute.jsx
│   │   ├── CustomerRoute.jsx
│   │   └── ScrollToTop.jsx
│   ├── utils\
│   │   ├── storage.js           # localStorage adapter, seed init, read/write/remove/recover
│   │   ├── pricing.js           # customization/subtotal/discount/delivery/total calculations + formatPKR
│   │   ├── catalog.js           # pure search/filter/sort/related/stock selectors
│   │   ├── orders.js            # order IDs, status transitions, customer stats, dashboard metrics, offer helpers
│   │   ├── validation.js        # schema + form validators
│   │   ├── auth.js              # demo password hash/credential helpers
│   │   ├── image.js             # client-side image validation/compression for admin uploads
│   │   ├── helpers.js           # date/ID/slug/clamp helpers
│   │   └── constants.js         # routes, statuses, thresholds, storage keys
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── tests\
│   └── unit\                    # Node built-in tests for pricing/storage/validation/catalog/orders/auth/helpers
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
├── package-lock.json
└── README.md                    # Phase 1/12 setup, demo credentials, localStorage reset, disclaimers
```

**Structure Decision**: Single frontend web SPA at `C:\Users\dell\Desktop\Bakery Project` (no backend
project). React Router DOM handles all customer and admin routes; Context providers own shared state;
`src/data/` holds local JSON seed modules; `src/utils/storage.js` is the only localStorage boundary;
`src/utils/pricing.js` and `validation.js` centralize business rules; admin and storefront share
`DataContext` so changes sync immediately in-session and persist across refresh.

## Architecture & Implementation Approach

- **Routing**: Customer routes (`/`, `/about`, `/shop`, `/categories`, `/product/:id`, `/cart`,
  `/checkout`, `/order-success/:orderId`, `/login`, `/signup`, `/account`, `/account/orders`, `/wishlist`,
  `/contact`, `/faq`) and admin routes (`/admin/login`, `/admin/dashboard`, `/admin/products`,
  `/admin/products/add`, `/admin/categories`, `/admin/orders`, `/admin/customers`,
  `/admin/inventory`, `/admin/offers`, `/admin/reviews`, `/admin/settings`) with a demo
  `AdminRoute` guard and not-found fallback.
- **State flow**: `AuthContext` (demo session/users), `DataContext` (catalog, orders, offers,
  reviews, settings, seed initialization, admin mutations), `CartContext` (persisted cart,
  coupon, totals), `WishlistContext` (persisted wishlist), `ToastContext` (feedback). Contexts
  subscribe to localStorage-backed store helpers so admin changes propagate to customer pages.
- **Seed and storage**: On first load, missing stores are initialized from `src/data/` JSON seed
  modules; invalid/corrupt stores are validated and repaired/reinitialized with a visible notice.
  Keys are namespaced (`sweetCrumbs.*`) and versioned. Writes catch quota/security errors and
  return structured results; no silent corruption.
- **Pricing**: Shared `utils/pricing.js` computes customization price adjustments, line totals,
  subtotal, one-coupon discount, delivery (free at merchandise subtotal >= Rs. 3,000, else
  settings delivery charge), grand total, and order snapshot totals. Stock and availability checks
  happen before cart add/update and checkout.
- **Cake customization**: Eligible cake products expose size (Small +Rs 0, Medium +Rs 500,
  Large +Rs 1,000), flavor, cream, custom message (max 80 chars), and special instructions (max
  300 chars); price display updates immediately and choices are saved in cart/order snapshots.
- **Images and fonts**: Product/hero images are bundled locally in `public/assets/images/` (no
  remote URLs at runtime); Playfair Display and Poppins are self-hosted via local font packages
  or local assets. Admin image uploads use local file selection, validate image type/size, preview
  immediately, and store data locally with quota error handling.
- **Demo auth**: Seeded demo admin and sample demo customers with documented credentials; demo
  passwords stored as client-side hashes (not claimed secure). Guests can browse, use wishlist,
  and check out; signed-in orders link to the customer account. Admin route guard is demo-only
  and clearly labeled.
- **Admin dashboard**: Computes metrics from current local orders/products/users; sample sales
  chart uses `data/sales.js` and is labeled "Sample data"; includes low-stock alerts (0 out of
  stock, 1-5 low stock), recent orders, top sellers, searchable/filterable orders, review
  moderation, offers/coupon management, settings, and destructive-action confirmations.
- **Testing**: Pure pricing/storage/validation/helper logic covered by Node built-in test files;
  each phase runs `npm run build` plus manual browser verification of its routes/actions,
  including mobile widths and edge cases before the next phase begins.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations: all gates I-VI pass with no waivers.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
