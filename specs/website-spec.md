# Feature Specification: Sweet Crumbs Bakery Frontend E-Commerce Platform

**Feature Branch**: `001-sweet-crumbs-bakery`  
**Created**: 2026-12-18  
**Status**: Draft  
**Input**: User description: "Complete frontend-only Sweet Crumbs Bakery e-commerce website with storefront, demo accounts, cart, checkout, wishlist, and a complete admin dashboard; no backend, database, API, or real payment integration."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Discover and evaluate bakery products (Priority: P1)

A visitor lands on Sweet Crumbs Bakery, explores the homepage and category shortcuts, browses the shop with search/filter/sort controls, and opens product details to compare prices, stock, ratings, customization options, and related items before deciding what to buy.

**Why this priority**: The catalog and product discovery experience are the core of the storefront; without them, no other shopping flow can succeed.

**Independent Test**: Open the home page, navigate to shop and product details, apply a category filter, search, sort, customize a cake option, and verify the displayed product information and price feedback change correctly.

**Acceptance Scenarios**:

1. **Given** a first-time visitor opens the site, **When** the home page loads, **Then** all homepage sections appear in the specified order with the required copy, buttons, categories, products, testimonials, and newsletter form.
2. **Given** the visitor selects a category shortcut on the home page, **When** the shop opens, **Then** the matching category filter is preselected and only matching products are shown.
3. **Given** the visitor is on the shop page, **When** they search, filter by category/price/rating/availability, sort results, or switch grid/list view, **Then** the product count and displayed products update to match the active criteria.
4. **Given** the visitor opens a customizable cake's details page, **When** they change size, flavor, cream, message, or special instructions, **Then** the displayed price updates when applicable and the chosen customization is carried into the cart.

---

### User Story 2 - Manage the cart and place a demo order (Priority: P1)

A shopper adds products to the cart, adjusts quantities, applies a demo coupon, reviews delivery charges and the grand total, and completes checkout to create a clearly labeled demo order with a confirmation screen.

**Why this priority**: Cart and checkout are the primary conversion path and the main business outcome of the site.

**Independent Test**: Add in-stock products, refresh the page to confirm persistence, update quantities, apply valid and invalid coupons, complete checkout with valid details, and verify the saved order, cleared cart, and confirmation details.

**Acceptance Scenarios**:

1. **Given** an available product, **When** the shopper adds it to the cart, **Then** the cart counter increases and the item persists after browser refresh.
2. **Given** an unavailable or out-of-stock product, **When** the shopper attempts to add it, **Then** the action is blocked with a clear message and the cart does not change.
3. **Given** items in the cart, **When** the shopper applies a valid active coupon, **Then** the discount is calculated from the merchandise subtotal and the grand total updates; invalid, disabled, or expired coupons show an error and do not change totals.
4. **Given** a cart with merchandise subtotal at or above the free-delivery threshold, **When** totals are recalculated, **Then** delivery is free; below the threshold, the configured delivery charge applies.
5. **Given** valid checkout details and an available cart, **When** the shopper places the order, **Then** a unique demo order ID is generated, the order snapshot is saved locally, the cart is cleared, and the order confirmation displays the order ID, summary, and a clear demo disclaimer.
6. **Given** the checkout form has missing or invalid fields, **When** the shopper attempts to place the order, **Then** submission is blocked and clear field-level errors are shown.

---

### User Story 3 - Use wishlist and demo customer account (Priority: P2)

A visitor saves favorite products to a persistent wishlist, creates or signs in to a demo account, edits profile details, changes the demo password, reviews their order history, and logs out.

**Why this priority**: Personalization and repeat-purchase features increase engagement, but the storefront and checkout can function independently as an MVP.

**Independent Test**: Add and remove wishlist items, refresh to confirm persistence, sign up, log out, log in, edit the profile, change the demo password, and verify only the signed-in customer's orders appear in their history.

**Acceptance Scenarios**:

1. **Given** a product card or product details page, **When** the visitor toggles wishlist, **Then** the product is added or removed from the wishlist, the state is reflected immediately, and it persists after refresh.
2. **Given** a wishlist item, **When** the visitor chooses move to cart, **Then** the available product is added to the cart and removed from the wishlist, with a clear message.
3. **Given** a new visitor, **When** they submit a valid signup form, **Then** a demo account is created with a unique email and the visitor becomes signed in; duplicate emails and invalid input are rejected.
4. **Given** a registered demo user, **When** they sign in with correct credentials, **Then** they reach account access; incorrect credentials show an error.
5. **Given** a signed-in customer, **When** they open account history, **Then** only orders associated with that customer are listed and each can be expanded to view details and current status.
6. **Given** a signed-in customer, **When** they edit profile details or change the demo password, **Then** the changes persist locally and the interface reports success or validation errors.

---

### User Story 4 - Admin manages catalog, categories, inventory, and offers (Priority: P2)

An administrator signs in to a separate dashboard and manages products, categories, stock levels, availability, promotions, coupon codes, and product images. Customer-facing catalog data reflects admin changes and survives refresh.

**Why this priority**: The storefront cannot remain accurate without catalog and promotion management; this is the core of the admin experience.

**Independent Test**: Sign in as the demo admin, create/edit/delete a product, update stock and availability, add a coupon, verify the storefront and cart reflect the changes, and confirm persistence after refresh.

**Acceptance Scenarios**:

1. **Given** an unauthenticated visitor opens an admin route, **When** access is checked, **Then** they are redirected to the admin login and cannot view dashboard content.
2. **Given** a signed-in admin, **When** they add, edit, delete, or toggle availability of a product, **Then** the change persists locally and is reflected on customer catalog and product pages.
3. **Given** a product image file is selected locally, **When** the admin saves it, **Then** a preview is stored with the product; unsupported files or storage failures show a clear error and preserve existing data.
4. **Given** a category with no assigned products, **When** the admin edits or deletes it, **Then** the storefront category lists update; an attempt to delete a category that still has products is blocked with an explanatory message.
5. **Given** an admin updates stock, **When** inventory is viewed or a product is browsed, **Then** stock status indicators and add-to-cart availability reflect the new quantity.
6. **Given** an admin creates or updates an offer/coupon, **When** it is enabled and valid, **Then** shoppers can apply it in the cart; when disabled or expired, redemption is rejected with a clear error.

---

### User Story 5 - Admin manages orders, customers, reviews, settings, and overview (Priority: P2)

An administrator monitors demo store performance, searches and updates orders, reviews customer records, moderates reviews, and maintains bakery settings that drive storefront content and delivery pricing.

**Why this priority**: These workflows complete the operational side of the demo and make admin changes meaningful across the customer experience.

**Independent Test**: View dashboard metrics, update an order status and verify it in customer history, inspect a customer, approve/reject/delete reviews, edit settings, and confirm the footer/contact/delivery calculations update.

**Acceptance Scenarios**:

1. **Given** local demo data exists, **When** the admin opens the dashboard overview, **Then** total products, total orders, total customers, total revenue, pending orders, completed orders, recent orders, top-selling products, low-stock alerts, and a clearly labeled sample sales chart are displayed.
2. **Given** demo orders exist, **When** the admin searches, filters, views details, changes status, or cancels an order, **Then** the change persists and appears in the associated customer's order history.
3. **Given** demo customers exist, **When** the admin opens customer management, **Then** each customer's name, email, phone, order count, total spending, registration date, and order history are visible.
4. **Given** demo reviews exist, **When** the admin approves, rejects, or deletes a review, **Then** its visibility on the associated product page updates accordingly.
5. **Given** the admin edits settings, **When** they save valid changes, **Then** bakery name, contact details, address, opening hours, delivery charges, and social links update throughout the storefront and checkout calculations.
6. **Given** an order reaches Delivered or Cancelled, **When** the admin views it, **Then** that terminal status cannot be changed further and the UI explains why.

---

### User Story 6 - Visitor uses trust, help, contact, and newsletter content (Priority: P3)

A visitor learns about the bakery, reads frequently asked questions, sends a demo contact message, and subscribes to the newsletter, with all submissions validated and persisted locally.

**Why this priority**: These pages build trust and complete the website, but they are not blockers for the buying flow.

**Independent Test**: Open About, FAQ, and Contact pages; submit valid and invalid contact/newsletter forms; verify local persistence and confirmation/error messages.

**Acceptance Scenarios**:

1. **Given** a visitor opens About Us, **When** the page loads, **Then** the required heading, introduction, story, mission, vision, core values, quality commitment, and reasons to choose the bakery are shown.
2. **Given** a visitor opens Contact Us, **When** the form is submitted with valid name, email, phone, subject, and message, **Then** the message is saved locally and a success confirmation is shown; invalid fields show errors.
3. **Given** a visitor opens FAQ, **When** they expand any question, **Then** the corresponding answer is displayed.
4. **Given** a visitor submits a valid newsletter email, **When** the subscription is saved, **Then** a confirmation is shown; invalid or duplicate emails receive clear feedback.

---

### Edge Cases

- Browser storage is empty on first visit: the app initializes the demo catalog, categories, offers, settings, sample reviews, demo admin, and clearly labeled sample demo data so every page has meaningful content.
- Browser storage is corrupt, partially missing, or unavailable: the app degrades safely with default data where possible and shows a clear storage error when persistence is impossible.
- Storage quota is exceeded (for example, large uploaded images): the current operation fails without corrupting existing data and displays an actionable error.
- Cart contains an item that later becomes out of stock or is deleted by the admin: the customer sees the item flagged as unavailable and cannot proceed to checkout until it is removed or adjusted.
- Quantity is reduced below one or exceeds available stock: the cart clamps the quantity to the valid range and explains the limit.
- Coupon is invalid, disabled, expired, or applied twice: the coupon is rejected or removed with a clear message and totals remain correct.
- Checkout has an empty cart, missing fields, invalid email/phone/postal code, or a delivery date in the past: checkout is blocked with specific errors.
- Online payment is selected: it is clearly marked unavailable/demo-only, cannot collect payment details, and cannot be used to place an order.
- Guest checkout: guest orders are saved and visible to admin, but only signed-in customer orders appear in that customer's account history.
- Admin tries to delete a category that still contains products: deletion is blocked until products are reassigned or deleted.
- Admin tries to change an order after Delivered or Cancelled: the status is terminal and the change is rejected.
- Duplicate signup email is case-insensitive: signup is rejected and the user is told to log in instead.
- Direct navigation to a missing product ID or unknown admin/storefront route: a helpful not-found state with navigation back to safety is shown.
- Rapidly switching filters, sorting, or search terms: the displayed result count and grid always match the last active controls without stale results.
- Refresh during cart, checkout, or admin editing: committed data remains; unsaved in-progress form edits are not required to persist.

## Requirements *(mandatory)*

### Functional Requirements

#### Storefront, Navigation, and Content

- **FR-001**: The system MUST be a browser-only demonstration frontend. It MUST NOT require or perform any backend calls, database writes, API requests, real payments, or real order transmission.
- **FR-002**: The system MUST clearly disclose on checkout, account, admin, dashboard, and order confirmation surfaces that data, authentication, orders, payments, and statistics are local demonstrations.
- **FR-003**: The storefront MUST provide the customer pages: Home, About Us, Shop, Categories, Product Details, Cart, Checkout, Order Confirmation, Login, Signup, My Account, My Orders, Wishlist, Contact Us, and FAQ. Unknown or missing-product paths MUST show a helpful not-found state.
- **FR-004**: The header MUST be sticky while scrolling and MUST include the bakery logo/brand name, Home, About Us, Shop, a working Categories dropdown, Contact Us, search, wishlist, account, cart, and a cart item counter.
- **FR-005**: The logo MUST navigate to home; every navigation link MUST reach its intended page; the search control MUST open a search interface that navigates to filtered shop results; wishlist and cart icons MUST open their respective pages; account MUST open login for guests or account for signed-in users; mobile navigation MUST use a working hamburger menu.
- **FR-006**: An announcement bar MUST display exactly: "Freshly Baked Daily | Free Delivery on Orders Above Rs. 3,000".
- **FR-007**: The home page MUST present sections in this order: hero, Shop by Category, Best Sellers, promotional banner, About preview, Why Choose Us, Featured Products, customer testimonials, newsletter, and footer.
- **FR-008**: The hero MUST show the heading "Freshly Baked Happiness, Every Single Day!", the specified description, and working "Shop Now" and "Explore Our Menu" buttons that lead to shopping discovery.
- **FR-009**: "Shop by Category" MUST show Cakes, Cupcakes, Cookies, Bread, Pastries, Donuts, and Desserts; each MUST be clickable and open the shop with the corresponding filter selected (Cakes groups the three cake categories; Bread maps to Fresh Bread).
- **FR-010**: Best Sellers MUST show 4-8 popular products with image, name, price, optional previous price, optional discount badge, star rating, wishlist, Add to Cart, and Quick View actions.
- **FR-011**: The promotional banner MUST show "A Little Sweetness Goes a Long Way!", an active promotional offer, and a working "Shop Now" button.
- **FR-012**: The About preview MUST show "Made with Love, Baked with Passion", the specified description, and a working "Discover Our Story" button leading to About Us.
- **FR-013**: Why Choose Us MUST show Fresh Ingredients, Expert Bakers, Premium Quality, Freshly Prepared, and Customer Satisfaction.
- **FR-014**: Featured Products MUST show a distinct product collection including new arrivals, using the same product card capabilities as Best Sellers.
- **FR-015**: Customer testimonials MUST show customer name, review text, star rating, and optional avatar, and MUST be clearly identified as sample testimonials.
- **FR-016**: The newsletter section MUST show "Get Sweet Updates!", the specified description, an email input, and Subscribe button; it MUST validate email format, save valid subscriptions locally, reject duplicates with feedback, and persist across refresh.
- **FR-017**: The footer MUST show bakery logo, short description, quick links, product categories, customer service links, contact information, opening hours, social media links, and copyright; all links MUST work and contact/identity values MUST reflect saved settings.
- **FR-018**: About Us MUST show the heading "Our Story, Our Passion, Your Happiness." and cover bakery introduction, company story, mission, vision, core values, quality commitment, and reasons to choose the bakery.
- **FR-019**: Contact Us MUST provide fields for Name, Email, Phone, Subject, and Message; validate required fields and email/phone format; save valid submissions locally; show success/error feedback; and display address, phone, email, opening hours, and social links from settings.
- **FR-020**: FAQ MUST provide expandable/collapsible questions and answers covering ordering, delivery, customization, payments/demo limitations, and account/wishlist help.
- **FR-021**: All interactive controls MUST be reachable by keyboard, have accessible labels/names, and images MUST have meaningful alternative text.

#### Catalog, Shop, and Product Details

- **FR-022**: The canonical shop categories MUST be Birthday Cakes, Wedding Cakes, Chocolate Cakes, Cupcakes, Cookies, Donuts, Fresh Bread, Pastries, and Desserts.
- **FR-023**: Every product MUST expose product ID, name, image(s), description, price, optional previous price, category, rating, stock quantity, availability status, and creation/new-arrival metadata for sorting.
- **FR-024**: The first visit MUST initialize at least 16 demo products from the supplied catalog table with the specified names and PKR prices, using appropriate bakery imagery and consistent image dimensions; all prices MUST be editable in admin.
- **FR-025**: The shop MUST support product-name search, category filtering, price-range filtering, minimum-rating filtering, availability filtering, and combined filters.
- **FR-026**: The shop MUST support sorting by Featured, Newest, Price Low to High, Price High to Low, and Highest Rated.
- **FR-027**: The shop layout MUST include page heading, breadcrumb, sidebar filters, search bar, sorting dropdown, live product count, grid/list toggle, responsive product grid, and pagination or Load More; changing any control MUST update results and count correctly.
- **FR-028**: The Categories page MUST list all categories with descriptions and product counts; selecting a category MUST open the shop filtered to it.
- **FR-029**: Product cards MUST provide image, name, category, price, previous price/discount badge when applicable, rating, stock/availability status, wishlist toggle, Add to Cart, Quick View, and link/open action to product details.
- **FR-030**: Quick View MUST open an accessible modal showing essential product information, stock, key options, and working add-to-cart/wishlist/view-details actions without leaving the page context; it MUST close via close button, Escape, and backdrop click.
- **FR-031**: Product Details MUST show image gallery, name, category, rating, price, previous price if discounted, full description, available sizes/flavors, quantity selector, customization options, stock status, Add to Cart, Add to Wishlist, and related products.
- **FR-032**: Customizable cakes MUST provide Cake Size (Small, Medium, Large), Flavor (Chocolate, Vanilla, Red Velvet, Strawberry), Cream (Chocolate, Vanilla, Buttercream), custom cake message, and special instructions; changing size or other price-affecting options MUST update the displayed price.
- **FR-033**: Adding from Product Details MUST add the selected quantity and chosen customization snapshot to the cart; customization details MUST be visible in cart and retained in order snapshots.
- **FR-034**: Adding unavailable, out-of-stock, or deleted products MUST be prevented with clear feedback.
- **FR-035**: Related products MUST show a small set of other available products from the same or complementary categories and MUST support opening their details and adding them to cart/wishlist.

#### Cart, Coupons, and Checkout

- **FR-036**: The cart MUST list selected products with image, name, customizations if any, unit price, quantity controls, line total, and remove action.
- **FR-037**: The cart MUST support increasing and decreasing quantity, removing items, clearing the cart, displaying item count, and preventing quantities below 1 or above available stock.
- **FR-038**: The cart MUST calculate and display subtotal, discount, delivery charges, and grand total in PKR with consistent currency formatting.
- **FR-039**: Delivery MUST be free when the merchandise subtotal is Rs. 3,000 or more; otherwise the configured delivery charge from settings MUST apply. For this calculation the threshold is based on merchandise subtotal before coupon discount.
- **FR-040**: The cart MUST support applying demo coupon codes SWEET10 (10%), BAKERY15 (15%), and WELCOME5 (5%); it MUST show the applied coupon, allow removal, accept one coupon per order, reject invalid/disabled/expired/double codes with feedback, and recompute totals.
- **FR-041**: Cart contents and applied coupon MUST persist in browser storage across refresh; if a persisted item is no longer available, it MUST be flagged and excluded from checkout until fixed.
- **FR-042**: Checkout MUST collect Full Name, Email Address, Phone Number, Complete Address, City, Postal Code, Delivery Date, Delivery Time, and Order Notes, and MUST prefill available signed-in profile data.
- **FR-043**: Checkout MUST validate required fields, email format, phone format, postal code format, and that Delivery Date is today or later; invalid submission MUST be blocked with specific errors.
- **FR-044**: Payment options MUST include Cash on Delivery (default usable option) and Online Payment marked as demo/unavailable; the system MUST NOT collect real card, bank, or wallet information and MUST prevent placing an order with the unavailable option.
- **FR-045**: Checkout MUST show the order summary with selected products, quantities, customizations, subtotal, discount, delivery charges, and grand total, updating consistently with cart state.
- **FR-046**: Placing a valid order MUST generate a unique demo order ID, create an order snapshot with customer details, line items, customization, totals, status Pending, and creation timestamp, save it locally, clear the cart, and navigate to the Order Confirmation.
- **FR-047**: The Order Confirmation MUST display the order ID, customer/order summary, status, total, and a clear notice that the order is a frontend demonstration and has not been transmitted to a real bakery.
- **FR-048**: Orders placed while signed in MUST be associated with that customer and appear in their My Orders history; guest orders MUST remain saved for admin management but MUST NOT appear in any customer's account history.
- **FR-049**: The cart and checkout MUST block progression when the cart is empty or contains no purchasable items.

#### Accounts, Wishlist, and Reviews

- **FR-050**: Signup MUST collect Full Name, Email, Password, and Confirm Password; validate all fields; reject duplicate emails case-insensitively; ensure password and confirmation match; create a local demo account; and sign the user in.
- **FR-051**: Login MUST validate Email and Password against local demo accounts, persist the signed-in session across refresh, show clear errors for wrong credentials, and provide working Logout.
- **FR-052**: My Account MUST allow viewing and editing profile details, changing the demo password with confirmation/validation, viewing order history and order details/status, managing wishlist access, and logging out.
- **FR-053**: My Orders MUST show only the signed-in customer's associated orders, newest first, with order ID, date, total, status, and expandable line-item/details view.
- **FR-054**: Wishlist MUST allow adding/removing products from product cards, quick view, product details, and a dedicated Wishlist page; persist across refresh; show item count; and allow moving an available item into the cart.
- **FR-055**: All demo authentication and local data MUST be clearly labeled as demonstration-only and not real-world secure authentication or data protection.

#### Admin Dashboard

- **FR-056**: The admin area MUST be separate in layout from the customer storefront and MUST include `/admin/login`, `/admin/dashboard`, `/admin/products`, `/admin/products/add`, `/admin/categories`, `/admin/orders`, `/admin/customers`, `/admin/inventory`, `/admin/offers`, `/admin/reviews`, and `/admin/settings` destinations.
- **FR-057**: Admin routes MUST be protected by a demo admin session guard: unauthenticated visitors are redirected to admin login, and only the demo administrator account can access admin pages; this MUST be described as a frontend demonstration guard, not real security.
- **FR-058**: A seeded demo administrator account MUST exist and its demo credentials MUST be documented; admin login MUST validate credentials, support logout, and persist session across refresh.
- **FR-059**: Admin layout MUST include sidebar navigation, top navigation, page title, main content area, notification icon with accessible behavior, and admin profile menu with logout.
- **FR-060**: Dashboard overview MUST display total products, total orders, total customers, total revenue, pending orders, completed orders, recent orders table, top-selling products, low-stock alerts, and a sales overview chart explicitly labeled as using sample/demo data.
- **FR-061**: Dashboard statistics MUST be computed from current local demo data (products, orders, customers) and MUST update when those records change.
- **FR-062**: Admin Product Management MUST support viewing, searching/filtering, adding, editing, and deleting products; updating name, description, price, previous price, category, stock, availability, and image(s); and previewing/saving locally selected image files.
- **FR-063**: Product creation/editing MUST validate required fields, non-negative stock, positive price, valid price relationship (previous price, if provided, must be greater than current price), and category selection; successful changes MUST immediately update customer catalog/product pages and persist across refresh.
- **FR-064**: Product image upload MUST accept common browser image formats, reject unsupported files with feedback, and handle storage quota errors without corrupting existing product data.
- **FR-065**: Admin Category Management MUST support adding, editing, deleting, viewing categories, and updating names/descriptions; changes MUST reflect in shop filters, categories page, home shortcuts, and product forms.
- **FR-066**: Deleting a category that still has assigned products MUST be blocked with a clear message; the admin must reassign or delete those products first.
- **FR-067**: Admin Order Management MUST support viewing all demo orders, searching by order ID/customer, filtering by status, viewing order and customer details, updating status among Pending, Confirmed, Preparing, Out for Delivery, Delivered, Cancelled, and cancelling eligible orders.
- **FR-068**: Order status changes and cancellations MUST persist locally and appear in the associated customer's order history; Delivered and Cancelled MUST be terminal states that cannot be changed.
- **FR-069**: Admin Customer Management MUST list registered demo customers and seeded sample customers with name, email, phone, order count, total spending, registration date, and drill-down order history.
- **FR-070**: Admin Inventory Management MUST list product name, SKU/product identifier, available stock, stock status, and stock update control; 0 stock MUST show Out of Stock and 1-5 units MUST show Low Stock; changes MUST update product availability/add-to-cart behavior.
- **FR-071**: Admin Offers Management MUST support creating, editing, deleting, enabling, and disabling promotions/coupons, setting discount percentages (0-100, with a valid positive discount for active redemption), unique coupon codes, optional expiry, and clearly identifying expired offers; active enabled offers MUST be redeemable in the cart.
- **FR-072**: Admin Reviews Management MUST display demo reviews with product/customer/rating/text/status and allow approving, rejecting, and deleting; approved reviews MUST appear on the associated product page, while pending/rejected reviews MUST remain hidden from customers.
- **FR-073**: Admin Settings MUST allow editing bakery name, contact details, address, opening hours, delivery charges, and social media links; valid saved changes MUST persist locally and update the header/footer/contact/FAQ/checkout as applicable.
- **FR-074**: All admin lists MUST provide relevant empty states and validation/error feedback, and destructive actions MUST require confirmation.

#### Local Data Management and Cross-App Synchronization

- **FR-075**: The system MUST persist demo data for products, categories, users, orders, cart, wishlist, reviews, offers, settings, newsletter subscriptions, contact messages, and admin session state in persistent storage on the user's device so it survives browser refresh and reopening.
- **FR-076**: Reusable data helpers MUST read, save, update, delete, initialize, and validate local records, gracefully recovering from missing, malformed, or partially corrupt stored data.
- **FR-077**: On first open, the app MUST initialize products, categories, the three demo coupons, settings, demo admin, and clearly labeled sample data (customers, orders, reviews, sales chart) so admin and customer views are usable immediately.
- **FR-078**: Admin changes to products, categories, offers, orders, settings, and reviews MUST be immediately reflected in customer-facing views in the active session and persist after refresh; conflicting or invalid updates MUST not silently overwrite valid data.
- **FR-079**: When browser storage is unavailable or full, the app MUST show clear errors and avoid crashes or silent data corruption.

#### Responsive, Feedback, and Quality Requirements

- **FR-080**: Every page MUST be usable on mobile phones (down to 360px wide), tablets, laptops, and desktop monitors without horizontal overflow; mobile MUST use a hamburger menu, responsive product grids, touch-friendly targets, and responsive forms.
- **FR-081**: The interface MUST follow the Sweet Crumbs Bakery visual identity: Chocolate Brown #6B422F, Warm Cream #F7F0E5, Caramel Gold #D8B98C, Dark Brown #382B20, White #FFFFFF, Muted Beige #E9DDCD; Playfair Display headings and Poppins body text; premium rounded cards, soft shadows, smooth hover effects, and professional buttons.
- **FR-082**: The app MUST show loading/initialization feedback for data loading or image import, informative notifications for cart/wishlist/admin actions, error messages for failures, and meaningful empty states for cart, wishlist, search/filter results, orders, reviews, offers, categories, products, and customers.
- **FR-083**: No required button, link, form, menu, modal, filter, sort, toggle, counter, chart, or dashboard action may be a dead control or placeholder; every listed feature MUST have real working behavior.
- **FR-084**: All prices, discounts, delivery charges, order totals, revenue figures, and spending summaries MUST use PKR formatting with consistent rounding to whole rupees unless a displayed value explicitly uses paise.
- **FR-085**: The application MUST remain maintainable and readable with reusable interface building blocks, consistent state management for cart/wishlist/auth/data, and no duplicate divergent copies of the same business rule.

### Key Entities *(include if feature involves data)*

- **Product**: A sellable bakery item with unique product ID, name, image(s), description, price, optional previous price, category, rating, stock quantity, availability, customization eligibility, featured/new-arrival flags, and creation metadata.
- **Category**: A catalog grouping with unique identifier, name, description, and associated product count; canonical shop categories include Birthday Cakes, Wedding Cakes, Chocolate Cakes, Cupcakes, Cookies, Donuts, Fresh Bread, Pastries, and Desserts.
- **Customer/User**: A demo account with unique identifier, full name, email (unique, case-insensitive), phone, default delivery details, demo password credential, registration date, and role (`customer` or `admin` for the seeded demo admin).
- **CartItem**: A selected product reference with quantity, selected customization (size, flavor, cream, message, special instructions), unit price snapshot, and line total.
- **Wishlist**: A per-browser collection of product references saved by the visitor.
- **Offer/Coupon**: A promotion with unique code, name/description, discount percentage, enabled/disabled state, optional expiry, and optionally associated promotional banner content.
- **Order**: A saved demo order with unique order ID, optional customer reference, customer name, email, phone, delivery address/city/postal code, delivery date/time, notes, line items with customization snapshots, subtotal, discount, delivery charges, grand total, payment method, status, and creation timestamp.
- **Review**: A demo product review with identifier, product reference, reviewer name, rating, text, moderation status (pending/approved/rejected), and creation metadata.
- **ContactMessage**: A saved contact form entry with name, email, phone, subject, message, and creation timestamp.
- **NewsletterSubscription**: A saved unique email subscription with timestamp.
- **Settings**: Bakery identity and operational settings including name, contact details, address, opening hours, delivery charge, free-delivery threshold context, and social links.
- **AdminSession / CustomerSession**: A local demo session indicating who is signed in, with no real-world security guarantees.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can reach any customer route, including Home, About, Shop, Categories, Product Details, Cart, Checkout, Login, Signup, Account, Wishlist, Contact, and FAQ, through working navigation with zero dead links and zero required pages missing.
- **SC-002**: On first launch, at least 16 demo products load and display their specified names, categories, and PKR prices; all 16 are searchable in the shop.
- **SC-003**: Applying search, category, price-range, rating, availability, or sort controls updates the displayed product list and count within 200 ms on a modern desktop browser with no mismatched results.
- **SC-004**: A shopper can add an available product, adjust quantity, apply a valid coupon, complete a valid checkout, and reach the order confirmation in under 3 minutes, with the cart cleared and a unique order ID shown.
- **SC-005**: For every tested cart combination, subtotal, discount, delivery charge, and grand total are arithmetically correct, and free delivery applies at a merchandise subtotal of Rs. 3,000 or more.
- **SC-006**: Cart, wishlist, account session, catalog/admin edits, settings, reviews, offers, orders, newsletter subscriptions, and contact messages all persist across a browser refresh in 100% of tested cases.
- **SC-007**: Admin product, category, offer, stock, review, and settings changes are visible to customer-facing views and remain after refresh in 100% of tested cases.
- **SC-008**: Admin order status updates appear in the associated customer's order history and remain after refresh; terminal Delivered/Cancelled statuses cannot be changed.
- **SC-009**: Unauthenticated or customer visitors cannot view admin pages; attempting an admin route redirects to admin login, and only the seeded demo admin session can access admin features.
- **SC-010**: All forms reject invalid submissions with field-specific, user-readable error messages and 0 invalid records are saved from tested invalid attempts.
- **SC-011**: All storefront and admin layouts render without horizontal overflow at 360px mobile width and at 1440px desktop width, and the mobile hamburger menu opens and closes all navigation links correctly.
- **SC-012**: Core customer pages become visually complete and interactive within 3 seconds on a modern desktop browser served locally; interactions provide feedback without apparent freezes.
- **SC-013**: Automated/manual checks find zero dead buttons, zero broken internal links, zero unfinished placeholder pages, and zero unresolved critical bugs at final acceptance.
- **SC-014**: Every simulated feature is clearly identified as a frontend demo in the interface; no payment data is collected and no user is led to believe an order was transmitted to a real bakery.
- **SC-015**: First-time initialization, corrupt storage recovery, storage-unavailable handling, invalid coupons, out-of-stock products, empty states, and admin validation failures all produce observable, non-crashing outcomes in 100% of tested edge cases.

## Assumptions

- **Single-browser demo scope**: All data lives on the user's device in the browser; data is not shared between browsers/devices/users, and clearing browser storage resets the app to initialized demo data.
- **No real-world security**: Demo accounts, passwords, admin privileges, and order history are local-only illustrations, not secure authentication, authorization, privacy, or payment processing.
- **Currency and demo pricing**: All prices and totals use PKR. Demo prices from the supplied 16-product table are starting values and are editable in Admin.
- **Category mapping decision**: The nine shop categories are canonical. Home category shortcuts group "Cakes" across Birthday Cakes, Wedding Cakes, and Chocolate Cakes, and map "Bread" to Fresh Bread; other home shortcuts match one-to-one. Demo cake and bread products are assigned to the closest canonical categories and are editable.
- **Delivery calculation default**: Delivery is free when merchandise subtotal (before coupon discount) is Rs. 3,000 or more; otherwise the delivery charge configured in Settings applies. The initial demo delivery charge is a clearly labeled editable value (default Rs. 250).
- **Coupon rules**: One coupon per order; discounts apply to merchandise subtotal only; coupon percentage must be greater than 0 and at most 100; disabled or expired offers are not redeemable. Initial demo coupons are SWEET10 (10%), BAKERY15 (15%), and WELCOME5 (5%).
- **Stock thresholds**: Quantity 0 is Out of Stock; quantity 1-5 is Low Stock; quantity above 5 is In Stock. Unavailable/out-of-stock products cannot be added or purchased.
- **Guest checkout**: Checkout is available to guests and signed-in customers. Signed-in orders are associated with the customer and shown in My Orders; guest orders are saved for admin management but not linked to any customer account.
- **Order lifecycle**: New orders start at Pending. Admin may set Pending, Confirmed, Preparing, Out for Delivery, Delivered, or Cancelled; Delivered and Cancelled are terminal.
- **Review visibility**: Approved reviews are visible on the associated product page; pending and rejected reviews are not shown to customers.
- **Seeded demo data**: On first visit, sample customers, sample orders, sample reviews, and sample sales chart values are seeded and clearly labeled as demo data. A seeded demo administrator account exists with credentials documented for testing; it is not a production credential.
- **Image handling**: Initial demo products use packaged bakery images. Admin selected images are read from local files and stored locally; cross-device upload sync is out of scope.
- **Deletion guard**: Categories with assigned products cannot be deleted until those products are reassigned or deleted.
- **Guest/admin access timing**: "Immediate" synchronization means reflected in the active app session and after refresh on the same browser; multi-tab real-time synchronization is not required.
- **No external services**: No email delivery, SMS, shipping, maps, analytics, payment gateways, or external API integrations are included.

## Out of Scope

- Backend services, databases, cloud functions, server-side sessions, Firebase, or any API integration.
- Real authentication security, password recovery via email, multi-factor authentication, or real admin role provisioning.
- Real payment collection or online payment processing.
- Real order transmission to the bakery, delivery tracking, or notifications.
- Multi-user, multi-device, or real-time synchronization.
- Native mobile apps, browser extensions, or offline-first service worker behavior.
- Tax calculation, multi-currency support, or real shipping-rate integration.
