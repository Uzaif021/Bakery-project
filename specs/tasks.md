# Tasks: Sweet Crumbs Bakery Frontend E-Commerce Platform

**Feature**: `001-sweet-crumbs-bakery` | **Input**: `specs/001-sweet-crumbs-bakery/` design documents  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`  
**Application root**: `C:\Users\dell\Desktop\Bakery Project` (all implementation paths below are relative
to this root unless they start with `specs/`)

**Testing**: Automated unit tests are included for pure utilities because `plan.md` mandates Node's
built-in test runner and `quickstart.md` defines phase QA gates. They are verification tasks, not a
TDD-first requirement; the feature specification does not mandate test-first development.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependency on incomplete tasks)
- **[Story]**: `[US1]`â€¦`[US6]` for user-story phases only; Setup, Foundational, and Polish tasks have no story label
- Every task includes the exact file path(s) it creates or edits

## Path Conventions

- Single frontend SPA: `src/`, `tests/`, `public/` at the application root above.
- Specification artifacts stay in `C:\Users\dell\Documents\Default Project\specs\001-sweet-crumbs-bakery\`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize the Vite + React + Tailwind project and base structure.

- [X] T001 Inspect `C:\Users\dell\Desktop\Bakery Project` for existing files and scaffold Vite + React (JavaScript) in place at `package.json`, `index.html`, `src/main.jsx`, and `src/App.jsx`; report and stop if unrelated working files exist instead of overwriting them.
- [X] T002 Install `react-router-dom`, `@fontsource/playfair-display`, `@fontsource/poppins`, and dev dependencies `tailwindcss@^3.4.0`, `postcss@^8.4.0`, `autoprefixer@^10.4.0`; add scripts `dev`, `build`, `preview`, and `test` plus `"type": "module"` in `package.json`.
- [X] T003 [P] Configure the React plugin and SPA build in `vite.config.js`; do not add a proxy or any server/API configuration.
- [X] T004 [P] Configure Tailwind content paths and extend colors (`chocolate #6B422F`, `cream #F7F0E5`, `caramel #D8B98C`, `dark #382B20`, `beige #E9DDCD`, white) and heading/body font families in `tailwind.config.js`.
- [X] T005 [P] Configure PostCSS with Tailwind and Autoprefixer in `postcss.config.js`.
- [X] T006 [P] Add Tailwind directives plus base body/heading styles, focus-visible rings, and reduced-motion handling in `src/index.css`.
- [X] T007 [P] Set up `src/main.jsx` with local Playfair Display/Poppins `@fontsource` imports, `src/index.css`, and a React root that renders `src/App.jsx`.
- [X] T008 Create the directory structure and keep files under `src/components/{common,layout,home,products,cart,admin}`, `src/pages`, `src/admin`, `src/context`, `src/data`, `src/hooks`, `src/routes`, `src/utils`, `tests/unit`, `public/assets/images/products`, and `public/assets/icons`.
- [X] T009 [P] Set the document title, meta description, theme color, and local favicon reference in `index.html`.
- [X] T010 [P] Create `.gitignore` covering `node_modules/`, `dist/`, and local build artifacts.
- [X] T011 [P] Create a `README.md` skeleton with run commands, demo-only warning, and links to `specs/001-sweet-crumbs-bakery/spec.md` and `plan.md` (full documentation completed in T115).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared data layer, business rules, contexts, layouts, and UI primitives that every user
story depends on.

**CRITICAL**: No user-story work can begin until this phase is complete.

- [X] T012 Create `src/utils/constants.js` with storage keys, route paths, roles, order/review statuses, stock thresholds, delivery slots, cake size/flavor/cream options, cake category IDs, payment methods, free-delivery threshold, and category aliases.
- [X] T013 Implement the injectable localStorage adapter (`createStorage`, `getBrowserStorage`, `read`, `write`, `remove`, `clearNamespace`) in `src/utils/storage.js`; no component may access `window.localStorage` directly.
- [X] T014 [P] Implement entity/schema validators and `validateStoreValue` in `src/utils/validation.js` for meta, products, categories, users, orders, cart, wishlist, reviews, offers, settings, newsletter subscriptions, contact messages, and sessions.
- [X] T015 Implement form validators (signup, login, profile, password change, checkout, contact, newsletter, product, category, offer, settings) in `src/utils/validation.js`; depends on T014.
- [X] T016 [P] Implement `src/utils/helpers.js` with `slugify`, unique ID generators, local date helpers, display date/time formatting, clamping, and safe JSON parsing.
- [X] T017 [P] Implement `src/utils/auth.js` with the documented demo password hash, credential creation/verification, email normalization, and credential stripping.
- [X] T018 [P] Implement `src/utils/pricing.js` with size adjustments, unit price, `computeCartPricing`, PKR formatting, discounts, delivery threshold, and checkout eligibility per data-model Â§4.
- [X] T019 [P] Implement `src/utils/catalog.js` with search/filter/sort, category alias resolution (`cakes`, `bread`), related products, stock status, purchasability, and category counts.
- [X] T020 [P] Implement `src/utils/orders.js` with unique `SC-YYMMDD-XXXX` IDs, status transitions, customer stats, dashboard metrics, active/expired offer helpers, customer order lookup, and product sales quantities.
- [X] T021 [P] Implement `src/utils/image.js` with image MIME/size validation and canvas-based compression to a bounded data URL for admin uploads.
- [X] T022 [P] Create the 9 canonical categories in `src/data/categories.js` with ids, names, slugs, and descriptions.
- [X] T023 [P] Create the 16 seeded products in `src/data/products.js` with exact names/PKR prices, category ids, SKUs, ratings, stock (two low-stock), customization flags, best-seller/featured flags, creation dates, and local image paths.
- [X] T024 [P] Create `src/data/users.js` with the seeded demo admin and three sample customers using `createDemoCredentials` from `src/utils/auth.js` and the documented demo credentials.
- [X] T025 [P] Create the three demo offers `SWEET10`, `BAKERY15`, and `WELCOME5` in `src/data/offers.js`.
- [X] T026 [P] Create the 8 sample reviews (5 approved, 2 pending, 1 rejected) in `src/data/reviews.js` linked to seeded product ids.
- [X] T027 [P] Create the 6 sample orders in `src/data/orders.js` (Delivered Ã—2, Out for Delivery, Preparing, Pending, Cancelled; one guest) using `src/utils/pricing.js` helpers so totals match data-model Â§2.8.
- [X] T028 [P] Create default bakery settings (identity, contact, address, hours, delivery charge 250, social links) in `src/data/settings.js`.
- [X] T029 [P] Create static content in `src/data/sales.js`, `src/data/testimonials.js`, and `src/data/faq.js` (sample chart, sample testimonials, FAQ entries) with clear demo labeling.
- [X] T030 Implement `initializeLocalData` in `src/utils/storage.js` using the seed manifest, schema validation, per-key recovery, `sc.v1.meta`, and structured startup notices; never overwrite valid data.
- [X] T031 [P] Add storage tests in `tests/unit/storage.test.js` covering empty storage seeding, corrupt JSON recovery, wrong-shape recovery, unavailable storage, quota errors, and namespaced clearing.
- [X] T032 [P] Add validation tests in `tests/unit/validation.test.js` for every form and entity rule, including duplicate email/coupon, postal code, delivery date, image constraints, and settings URLs.
- [X] T033 [P] Add pricing tests in `tests/unit/pricing.test.js` for customization adjustments, subtotal/discount/delivery/grand-total formulas, free-delivery threshold at Rs. 3,000, coupon statuses, and empty/invalid carts.
- [X] T034 [P] Add catalog tests in `tests/unit/catalog.test.js` for search, combined filters, all five sorts, category aliases, related products, and stock thresholds.
- [X] T035 [P] Add order tests in `tests/unit/orders.test.js` for ID format/uniqueness, terminal statuses, customer stats, dashboard metrics, active/expired offers, and top-selling quantities.
- [X] T036 [P] Add auth/helper tests in `tests/unit/auth.test.js` and `tests/unit/helpers.test.js` for hashing/verification, email normalization, credential stripping, slug/ID generation, date helpers, and clamping.
- [X] T037 [P] Implement `src/context/ToastContext.jsx` and `src/components/common/Toast.jsx` with an accessible live region, success/error/info/warning helpers, and dismiss controls.
- [X] T038 Implement `src/context/DataContext.jsx` state loading plus product and category actions (`addProduct`, `updateProduct`, `deleteProduct`, availability/stock updates, category CRUD with deletion guard) using validated storage writes.
- [X] T039 Extend `src/context/DataContext.jsx` with offer, review, order, settings, newsletter, and contact actions (`placeOrder`, status/cancel, offer CRUD/toggle, review moderation, settings update, subscribe, contact submission) per contracts/context-contracts.md Â§2.2.
- [X] T040 [P] Implement `src/context/AuthContext.jsx` with seeded users, customer/admin sessions, signup/login/logout, profile update, password change, admin login/logout, role resolution, and credential stripping.
- [X] T041 Implement `src/context/CartContext.jsx` with persisted cart state, live `computeCartPricing` results, add/update/remove/clear, coupon apply/remove, quantity clamping, and revalidation effects for product/offer/settings changes.
- [X] T042 Implement `src/context/WishlistContext.jsx` with persisted product ids, enriched items, toggle/remove, orphan pruning, and `moveToCart` using `useCart`.
- [X] T043 [P] Implement `src/components/layout/AnnouncementBar.jsx` with the exact copy `Freshly Baked Daily | Free Delivery on Orders Above Rs. 3,000`.
- [X] T044 [P] Implement `src/components/layout/Navbar.jsx` and `src/components/layout/MobileMenu.jsx` with logo/home link, navigation, working Categories dropdown, search-to-shop, wishlist, account/login, cart counter, hamburger menu, keyboard/ARIA behavior, and sticky positioning.
- [X] T045 [P] Implement `src/components/layout/Footer.jsx` with settings-driven brand/contact/hours/social links, quick links, product categories, customer service links, and the site-wide demo disclaimer.
- [X] T046 Implement `src/components/layout/StorefrontLayout.jsx` and `src/components/layout/PageHeader.jsx` composing announcement bar, navbar, `<Outlet />`, footer, and page title/breadcrumb support.
- [X] T047 [P] Implement `src/components/admin/AdminSidebar.jsx`, `src/components/admin/AdminNavbar.jsx`, and `src/components/admin/AdminLayout.jsx` with sidebar/topbar, notification icon, admin profile menu/logout, demo disclosure, and `<Outlet />`.
- [X] T048 [P] Implement `src/admin/AdminLogin.jsx` with demo credentials form, validation, error handling, redirect to requested admin route, and clear demo-only messaging.
- [X] T049 [P] Implement `src/components/common/Button.jsx`, `Input.jsx`, `Loader.jsx`, `Breadcrumb.jsx`, and `EmptyState.jsx` with accessible labels, disabled/loading states, and consistent Tailwind styling.
- [X] T050 [P] Implement `src/components/common/Modal.jsx`, `ConfirmModal.jsx`, `Icons.jsx`, `ProductImage.jsx`, `StorageBanner.jsx`, and `LoadMore.jsx` with focus trap/Escape/backdrop close, local icon SVGs, image fallback, storage warning, and accessible Load More.
- [X] T051 [P] Implement shared admin components `src/components/admin/DashboardCard.jsx`, `DataTable.jsx`, `OrderStatusBadge.jsx`, and `SalesChart.jsx` (SVG chart with sample-data label and accessible summary).
- [X] T052 [P] Implement `src/components/home/Newsletter.jsx` with email validation, duplicate feedback, success state, and demo-only labeling using `useData().subscribeNewsletter` and `useToast`.
- [X] T053 Implement `src/routes/AdminRoute.jsx`, `src/routes/CustomerRoute.jsx`, `src/routes/ScrollToTop.jsx`, `src/pages/NotFound.jsx`, and a minimal `src/routes/AppRoutes.jsx` containing only the catch-all NotFound route (storefront/admin routes are added by their story phases).
- [X] T054 Implement `src/App.jsx` provider composition (`ToastProvider` â†’ `DataProvider` â†’ `AuthProvider` â†’ `CartProvider` â†’ `WishlistProvider` â†’ `BrowserRouter`), startup notice banner, `ScrollToTop`, and `AppRoutes`; update `src/main.jsx` to call `initializeLocalData` and pass startup state to `App`.

**Checkpoint**: Foundational data, business rules, contexts, layouts, and shared UI are complete; user-story work can begin.

---

## Phase 3: User Story 1 - Discover and evaluate bakery products (Priority: P1) â€” MVP

**Goal**: Deliver the complete homepage, shop discovery, categories, and product-detail experience.

**Independent Test**: Open the home page, navigate to shop and product details, apply a category filter, search, sort, customize a cake option, and verify displayed product information and price feedback change correctly.

### Implementation for User Story 1

- [X] T055 [P] [US1] Implement `src/components/products/ProductCard.jsx` with image, name, category, price/previous price/discount badge, rating, stock status, wishlist toggle, Add to Cart, Quick View callback prop, and product-detail link.
- [X] T056 [US1] Implement `src/components/products/ProductGrid.jsx` using `ProductCard` with responsive grid/list layouts and empty-result support; depends on T055.
- [X] T057 [P] [US1] Implement `src/components/products/ProductFilters.jsx` with category checkboxes (including cake group), min/max price, minimum rating, in-stock toggle, clear-filters action, and mobile filter disclosure.
- [X] T058 [P] [US1] Implement `src/components/products/ProductSort.jsx` with Featured, Newest, Price Lowâ€“High, Price Highâ€“Low, and Highest Rated options.
- [X] T059 [P] [US1] Implement `src/components/products/ProductGallery.jsx` with accessible thumbnails, selected image state, alt text, and fallback handling.
- [X] T060 [P] [US1] Implement `src/components/products/QuickViewModal.jsx` with product summary, stock, customization entry point/link, wishlist/add-to-cart actions, and close button/Escape/backdrop behavior.
- [X] T061 [P] [US1] Implement `src/components/products/CategoryCard.jsx` with category name, description, derived product count, and shop link.
- [X] T062 [P] [US1] Implement `src/components/home/Hero.jsx` with the exact heading `Freshly Baked Happiness, Every Single Day!`, specified description, Shop Now button, and Explore Our Menu button.
- [X] T063 [US1] Implement `src/components/home/CategorySection.jsx` with Cakes, Cupcakes, Cookies, Bread, Pastries, Donuts, and Desserts shortcuts linking to correctly filtered shop URLs; uses `CategoryCard`/category aliases.
- [X] T064 [US1] Implement `src/components/home/BestSellers.jsx` showing 4â€“8 `isBestSeller` products through `ProductCard` with Quick View callback support.
- [X] T065 [P] [US1] Implement `src/components/home/PromoBanner.jsx` with `A Little Sweetness Goes a Long Way!`, the active redeemable offer, and a working Shop Now link.
- [X] T066 [P] [US1] Implement `src/components/home/AboutPreview.jsx` with `Made with Love, Baked with Passion`, the specified description, and a Discover Our Story link to About.
- [X] T067 [P] [US1] Implement `src/components/home/WhyChooseUs.jsx` with Fresh Ingredients, Expert Bakers, Premium Quality, Freshly Prepared, and Customer Satisfaction.
- [X] T068 [US1] Implement `src/components/home/FeaturedProducts.jsx` with the distinct featured collection/new arrivals and `ProductCard` actions; depends on T055.
- [X] T069 [P] [US1] Implement `src/components/home/Testimonials.jsx` using `src/data/testimonials.js` with name, review text, star rating, optional avatar, and visible sample/demo labeling.
- [X] T070 [US1] Implement `src/pages/Home.jsx` composing Hero â†’ Shop by Category â†’ Best Sellers â†’ Promo Banner â†’ About Preview â†’ Why Choose Us â†’ Featured Products â†’ Testimonials â†’ Newsletter in the required order, including Quick View modal state.
- [X] T071 [US1] Implement `src/pages/Categories.jsx` listing all categories with descriptions, derived product counts, and links to filtered shop results.
- [X] T072 [US1] Implement `src/pages/Shop.jsx` with URL-synced search/category/price/rating/stock/sort params, live count, grid/list toggle, Load More batches of 8, combined filtering via `filterAndSortProducts`, and Quick View state.
- [X] T073 [US1] Implement `src/pages/ProductDetails.jsx` with gallery, name/category/rating/prices/description, stock, quantity, cake size/flavor/cream/message/instructions, live price updates, add-to-cart/wishlist, approved reviews, and related products.
- [X] T074 [US1] Add storefront routes for Home, Shop, Categories, and Product Details to `src/routes/AppRoutes.jsx` under `StorefrontLayout`, keeping the NotFound catch-all.

**Checkpoint**: User Story 1 is independently functional and testable on seeded data.

---

## Phase 4: User Story 2 - Manage the cart and place a demo order (Priority: P1)

**Goal**: Deliver cart management, coupons, checkout validation, order creation, and confirmation.

**Independent Test**: Add in-stock products, refresh to confirm persistence, update quantities, apply valid and invalid coupons, complete checkout with valid details, and verify the saved order, cleared cart, and confirmation details.

### Implementation for User Story 2

- [X] T075 [P] [US2] Implement `src/components/cart/CartItem.jsx` with image/name/customization, unit price, quantity controls, line total, remove action, and unavailable/out-of-stock flags.
- [X] T076 [P] [US2] Implement `src/components/cart/CartSummary.jsx` showing subtotal, discount, delivery, grand total, free-delivery progress/notice, and checkout eligibility.
- [X] T077 [P] [US2] Implement `src/components/cart/CouponForm.jsx` with apply/remove, applied-coupon display, invalid/disabled/expired/already-applied feedback, and one-coupon messaging.
- [X] T078 [US2] Implement `src/pages/Cart.jsx` composing cart lines, summary, coupon form, empty state, clear-cart confirmation, invalid-line blocking, and shop links; depends on T075â€“T077.
- [X] T079 [P] [US2] Implement `src/components/cart/CheckoutForm.jsx` with all required customer/delivery fields, profile prefill, field-level errors, date min/validation, delivery slots, notes limit, and disabled Online Payment disclosure.
- [X] T080 [P] [US2] Implement `src/components/cart/OrderSummary.jsx` with selected items, quantities/customizations, subtotal, discount, delivery, and grand total from `useCart`.
- [X] T081 [US2] Implement `src/pages/Checkout.jsx` with guest/signed-in flow, profile prefill, form + cart validation, Cash on Delivery placement via `useData().placeOrder`, cart clearing only after success, and navigation to `/order-success/:orderId`.
- [X] T082 [P] [US2] Implement `src/pages/OrderSuccess.jsx` loading the order by route id, showing ID/customer/items/status/total, demo disclaimer, and a helpful missing-order state.
- [X] T083 [US2] Add Cart, Checkout, and Order Success routes to `src/routes/AppRoutes.jsx`.
- [X] T084 [US2] Add checkout-focused tests in `tests/unit/checkout.test.js` for coupon/delivery/total edge cases, order ID uniqueness, empty/invalid carts, and guest-versus-signed-in order association helpers.

**Checkpoint**: User Stories 1 and 2 work together end to end; US2's cart/checkout path is independently testable from seeded products.

---

## Phase 5: User Story 3 - Use wishlist and demo customer account (Priority: P2)

**Goal**: Deliver persistent wishlist, demo signup/login, account management, and customer order history.

**Independent Test**: Add/remove wishlist items, refresh, sign up, log out, log in, edit the profile, change the password, and verify only the signed-in customer's orders appear in history.

### Implementation for User Story 3

- [X] T085 [P] [US3] Implement `src/pages/Wishlist.jsx` with persisted items, availability/stock badges, remove, move-to-cart, empty state, and product-detail links.
- [X] T086 [P] [US3] Implement `src/pages/Login.jsx` with email/password validation, generic credential errors, redirect-to-requested-route behavior, signup link, and demo-only disclosure.
- [X] T087 [P] [US3] Implement `src/pages/Signup.jsx` with full name/email/password/confirm validation, duplicate-email feedback, auto sign-in, redirect behavior, and demo-only disclosure.
- [X] T088 [P] [US3] Implement `src/components/account/ProfileForm.jsx` and `src/components/account/PasswordForm.jsx` with validation, success/error feedback, and empty-or-valid address field rules.
- [X] T089 [US3] Implement `src/pages/Account.jsx` with profile summary/edit, password change, wishlist/order links, logout, and demo-account disclosure; depends on T088.
- [X] T090 [US3] Implement `src/pages/Orders.jsx` showing only the signed-in customer's orders newest first, with order ID/date/total/status and expandable line-item details.
- [X] T091 [US3] Add Login, Signup, Account, My Orders, and Wishlist routes to `src/routes/AppRoutes.jsx`, with `CustomerRoute` guards where required.
- [X] T092 [US3] Add account/auth tests in `tests/unit/account.test.js` for signup duplicates, profile validation, password-change rules, session scoping, and customer order filtering.

**Checkpoint**: Wishlist and account flows are independently functional; US1/US2 remain intact.

---

## Phase 6: User Story 4 - Admin manages catalog, categories, inventory, and offers (Priority: P2)

**Goal**: Deliver admin product/category CRUD, image uploads, inventory updates, and coupon management.

**Independent Test**: Sign in as the demo admin, create/edit/delete a product, update stock and availability, add a coupon, verify the storefront and cart reflect the changes, and confirm persistence after refresh.

### Implementation for User Story 4

- [X] T093 [P] [US4] Implement `src/admin/Products.jsx` with searchable/filterable product table, image/name/SKU/category/price/stock/availability columns, edit/delete actions with confirmation, and empty state.
- [X] T094 [P] [US4] Implement `src/components/admin/ProductForm.jsx` with all product fields, category/customizable rules, price/previous-price/stock/rating validation, local image upload/preview/compression, and inline errors.
- [X] T095 [US4] Implement `src/admin/ProductAdd.jsx` using `ProductForm` for create and edit modes (including `?edit=<productId>`), success navigation, and storage-error handling; depends on T094.
- [X] T096 [P] [US4] Implement `src/admin/Categories.jsx` with add/edit/delete, product counts, validation, deletion guard messaging, and confirmation dialogs.
- [X] T097 [P] [US4] Implement `src/admin/Inventory.jsx` with product/SKU/stock/status columns, stock update control, low/out-of-stock indicators, and immediate persistence.
- [X] T098 [P] [US4] Implement `src/admin/Offers.jsx` with offer/coupon CRUD, enable/disable toggle, discount percentage, expiry display/validation, and destructive confirmation.
- [X] T099 [US4] Add Admin Login and admin catalog routes (Products, Add Product, Categories, Inventory, Offers) to `src/routes/AppRoutes.jsx` under `AdminRoute`/`AdminLayout`.
- [X] T100 [US4] Add admin catalog tests in `tests/unit/admin-catalog.test.js` for product/category/offer validation, category deletion guards, image constraints, and offer redeemability.

**Checkpoint**: Admin catalog, inventory, and offers changes are reflected on customer pages and survive refresh.

---

## Phase 7: User Story 5 - Admin manages orders, customers, reviews, settings, and overview (Priority: P2)

**Goal**: Deliver dashboard metrics, order management, customer insights, review moderation, and settings.

**Independent Test**: View dashboard metrics, update an order status and verify it in customer history, inspect a customer, approve/reject/delete reviews, edit settings, and confirm footer/contact/delivery calculations update.

### Implementation for User Story 5

- [X] T101 [P] [US5] Implement `src/admin/Dashboard.jsx` with total products/orders/customers/revenue, pending/completed orders, recent orders, top sellers, low-stock alerts, and the sample sales chart labeled "Sample data".
- [X] T102 [P] [US5] Implement `src/admin/Orders.jsx` with order search, status filter, details view, status updates, cancellation confirmation, terminal-state blocking, and customer linkage display.
- [X] T103 [P] [US5] Implement `src/admin/Customers.jsx` with customer name/email/phone/order count/total spending/registration date and expandable order history using `getCustomerStats`.
- [X] T104 [P] [US5] Implement `src/admin/Reviews.jsx` with review/product/rating/text/status display, approve/reject actions, delete confirmation, and product-page visibility effects.
- [X] T105 [P] [US5] Implement `src/admin/Settings.jsx` with bakery identity/contact/address/hours/delivery charge/social fields, validation, save feedback, and immediate storefront/cart updates.
- [X] T106 [US5] Add Dashboard, Orders, Customers, Reviews, and Settings routes to `src/routes/AppRoutes.jsx` under the admin guard/layout.
- [X] T107 [US5] Add admin operations tests in `tests/unit/admin-orders.test.js` for terminal statuses, customer stats, dashboard revenue/metrics, review visibility, and settings-driven delivery calculations.
- [X] T108 [US5] Wire the `AdminNavbar` notification dropdown to pending-order and low-stock counts with links to `/admin/orders` and `/admin/inventory` in `src/components/admin/AdminNavbar.jsx`.

**Checkpoint**: All admin operations are functional; customer-facing order history, reviews, footer/contact, and delivery totals stay in sync.

---

## Phase 8: User Story 6 - Visitor uses trust, help, contact, and newsletter content (Priority: P3)

**Goal**: Deliver About, FAQ, Contact, and complete newsletter subscription UX.

**Independent Test**: Open About, FAQ, and Contact; submit valid and invalid contact/newsletter forms; verify local persistence and confirmation/error messages.

### Implementation for User Story 6

- [X] T109 [P] [US6] Implement `src/pages/About.jsx` with `Our Story, Our Passion, Your Happiness.`, bakery introduction, story, mission, vision, core values, quality commitment, and reasons to choose the bakery.
- [X] T110 [P] [US6] Implement `src/pages/FAQ.jsx` and `src/components/common/FAQItem.jsx` with accessible expand/collapse questions covering ordering, delivery, customization, demo payments, accounts, and wishlist help.
- [X] T111 [P] [US6] Implement `src/pages/Contact.jsx` with name/email/phone/subject/message validation, local save via `useData().submitContactMessage`, success/error feedback, and settings-driven address/phone/email/hours/social links.
- [X] T112 [P] [US6] Complete the newsletter UX in `src/components/home/Newsletter.jsx` (email format, duplicate rejection, success confirmation, persistence, demo label) and ensure `src/pages/Home.jsx` renders it.
- [X] T113 [US6] Add About, Contact, and FAQ routes to `src/routes/AppRoutes.jsx` under `StorefrontLayout`.
- [X] T114 [US6] Add content-form tests in `tests/unit/content.test.js` for contact validation, newsletter email/duplicate rules, FAQ data shape, and settings-driven contact values.

**Checkpoint**: All required storefront content/help pages are functional and independently testable.

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Final documentation, responsive/accessibility/performance hardening, and full QA.

- [X] T115 [P] Write the complete `README.md` with setup, scripts, demo credentials, localStorage keys/reset, demo limitations, SPA fallback note, and feature overview.
- [X] T116 Audit and fix responsive layouts at 360px, tablet, laptop, and 1440px across `src/components/**` and `src/pages/**`; eliminate horizontal overflow and verify the hamburger menu.
- [X] T117 Audit and fix accessibility across `src/components/**` and `src/pages/**`: labels, focus management, modal/dropdown keyboard behavior, ARIA live regions, alt text, contrast, and touch targets.
- [X] T118 Optimize performance: lazy-load admin routes with `React.lazy`/`Suspense` in `src/routes/AppRoutes.jsx`, add image `loading`/dimensions, and verify search/filter updates under 200 ms.
- [X] T119 Audit empty, loading, error, and validation states across customer and admin pages, including storage-unavailable/quota banners and not-found states.
- [X] T120 Audit persistence and edge cases: corrupt/missing storage recovery, coupon/stock invalidation, deleted products, terminal order statuses, guest order privacy, and refresh persistence.
- [X] T121 Audit demo disclosures and sample labeling across checkout, account, admin, order confirmation, testimonials, reviews, sales chart, newsletter, and contact surfaces.
- [X] T122 Run the full `quickstart.md` QA checklist (SC-001â€“SC-015), verify zero dead buttons/broken internal links/placeholder pages, and fix all defects.
- [X] T123 Clean up unused code/assets, verify no prohibited stack/network usage with a repository grep (no Firebase/API/backend/TypeScript), and run final `npm test` + `npm run build` in `C:\Users\dell\Desktop\Bakery Project`.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup; blocks every user story.
- **User Stories (Phase 3â€“8)**: Depend on Foundational (T054). Priority order is US1 â†’ US2 â†’ US3 â†’ US4/US5 â†’ US6; US4 and US5 may run in parallel once the admin shell exists.
- **Polish (Phase 9)**: Depends on all desired user stories being complete.

### Foundational internal order

1. T012 constants â†’ T013â€“T029 utilities and seeds.
2. T030 initialization â†’ T031â€“T036 unit tests.
3. T037 ToastContext â†’ T038/T039 DataContext â†’ T040 AuthContext â†’ T041 CartContext â†’ T042 WishlistContext.
4. T043â€“T052 layouts/common/admin/newsletter components â†’ T053 guards/NotFound/minimal routes â†’ T054 App wiring.

### User Story Dependencies

- **US1 (P1)**: After T054; no other story dependency.
- **US2 (P1)**: After T054; uses US1 product cards/details as add-to-cart entry points but cart/checkout logic is independently testable with seeded products.
- **US3 (P2)**: After T054; wishlist page uses US1 product cards and US2 cart for move-to-cart; auth/account pages are independently testable.
- **US4 (P2)**: After T054 and admin shell (T047/T048); independent of storefront stories, though verifying customer reflection uses US1/US2 pages.
- **US5 (P2)**: After T054 and admin shell; seeded orders make dashboard/order tests possible without US2, but newly placed orders require US2.
- **US6 (P3)**: After T054 and storefront layout; independent of US1â€“US5 except shared footer/home newsletter placement.

### Within Each User Story

- Shared components/primitives before pages that compose them.
- Page implementation before route wiring.
- Route wiring before the story checkpoint.
- Tests may be written alongside implementation; run them at the checkpoint.

---

## Parallel Opportunities

- Setup: T003â€“T007 and T009â€“T011 can run in parallel after scaffolding/install.
- Foundational: T014, T016â€“T029, T031â€“T036, T037, T043â€“T052 are largely file-independent and can be parallelized once T012 is complete; contexts T038â€“T042 and App wiring T053â€“T054 remain sequential.
- US1: ProductCard, filters, sort, gallery, quick view, category card, hero, promo, about preview, why-choose-us, and testimonials are independent files; grid/home/shop/details pages wait on their dependencies.
- US2: CartItem, CartSummary, CouponForm, CheckoutForm, OrderSummary, and OrderSuccess can be built in parallel; Cart/Checkout pages compose them.
- US3: Wishlist, Login, Signup, and account form components are independent files; Account page follows the forms.
- US4: Products, Categories, Inventory, and Offers pages are independent; ProductAdd follows ProductForm.
- US5: Dashboard, Orders, Customers, Reviews, and Settings pages are independent; route wiring follows.
- US6: About, FAQ, Contact, and Newsletter are independent; route wiring follows.
- Polish: README and content-disclosure audits can run in parallel; responsive/accessibility/performance audits should be coordinated to avoid editing the same files simultaneously.

---

## Parallel Example: User Story 1

```text
Task T055: ProductCard
Task T057: ProductFilters
Task T058: ProductSort
Task T059: ProductGallery
Task T060: QuickViewModal
Task T061: CategoryCard
Task T062: Hero
Task T065: PromoBanner
Task T066: AboutPreview
Task T067: WhyChooseUs
Task T069: Testimonials
```

## Parallel Example: User Story 2

```text
Task T075: CartItem
Task T076: CartSummary
Task T077: CouponForm
Task T079: CheckoutForm
Task T080: OrderSummary
Task T082: OrderSuccess page
```

## Parallel Example: Admin Stories 4 and 5

```text
US4: T093 Products, T096 Categories, T097 Inventory, T098 Offers
US5: T101 Dashboard, T102 Orders, T103 Customers, T104 Reviews, T105 Settings
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 (Setup).
2. Complete Phase 2 (Foundational) â€” mandatory.
3. Complete Phase 3 (US1).
4. **STOP and VALIDATE**: run the US1 independent test and the catalog unit tests.
5. This yields a browsable bakery catalog MVP.

### Conversion MVP (Recommended)

Complete Setup + Foundational + **US1 + US2** to deliver the full browse â†’ cart â†’ checkout â†’ order
confirmation loop. This is the smallest slice that behaves like a real bakery storefront (with demo
data), even before accounts or admin management.

### Incremental Delivery

1. Setup + Foundational â†’ shared platform ready.
2. US1 â†’ catalog MVP â†’ validate.
3. US2 â†’ cart/checkout demo â†’ validate.
4. US3 â†’ wishlist/account â†’ validate.
5. US4 â†’ admin catalog/inventory/offers â†’ validate.
6. US5 â†’ admin operations/dashboard â†’ validate.
7. US6 â†’ trust/help/contact/newsletter â†’ validate.
8. Polish â†’ responsive/a11y/performance/QA/docs â†’ final acceptance.

### Parallel Team Strategy

- Team completes Setup + Foundational together.
- After T054: Developer A takes US1/US2 storefront; Developer B takes US4/US5 admin; Developer C takes
  US3 and US6 content/account flows.
- Integrate at each story checkpoint and run `npm test` + `npm run build`.

---

## Task Summary

| Phase | Tasks | Count |
|---|---|---:|
| Setup | T001â€“T011 | 11 |
| Foundational | T012â€“T054 | 43 |
| US1 â€” Catalog discovery (P1, MVP) | T055â€“T074 | 20 |
| US2 â€” Cart & checkout (P1) | T075â€“T084 | 10 |
| US3 â€” Wishlist & account (P2) | T085â€“T092 | 8 |
| US4 â€” Admin catalog/inventory/offers (P2) | T093â€“T100 | 8 |
| US5 â€” Admin operations/dashboard (P2) | T101â€“T108 | 8 |
| US6 â€” Trust/help/contact/newsletter (P3) | T109â€“T114 | 6 |
| Polish & QA | T115â€“T123 | 9 |
| **Total** | **T001â€“T123** | **123** |

### Independent Test Criteria

- **US1**: Home, shop, categories, and product details work with seeded data; search/filter/sort/customization update results and prices.
- **US2**: Cart persists, quantities/coupons/totals are correct, checkout creates a unique order, clears the cart, and shows confirmation.
- **US3**: Wishlist persists; signup/login/logout/profile/password work; My Orders shows only the signed-in customer's orders.
- **US4**: Admin can CRUD products/categories/offers, update inventory, and see changes reflected in the storefront/cart after refresh.
- **US5**: Dashboard metrics compute from local data; order status changes reach customer history; reviews/settings affect storefront content and delivery.
- **US6**: About/FAQ/Contact/newsletter forms validate, persist locally, and show confirmation/error feedback.

### Suggested MVP Scope

- **Minimum catalog MVP**: Setup + Foundational + **US1**.
- **Recommended usable demo**: Setup + Foundational + **US1 + US2** (browse â†’ cart â†’ checkout â†’ confirmation).

---

## Notes

- `[P]` marks tasks that can be worked in parallel when their listed prerequisites are complete.
- Every user-story task carries its `[USn]` label for traceability to `spec.md`.
- Do not create fake buttons, placeholder pages, or external network calls at any phase.
- Each phase ends with a checkpoint; run relevant unit tests and `npm run build` before proceeding.
- Commit after each task or logical group once a git repository exists.
