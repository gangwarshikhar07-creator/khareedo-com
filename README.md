# Khareedo.com — Full-Stack E-Commerce Platform

Khareedo.com is a modern, responsive full-stack e-commerce web application inspired by Amazon and Flipkart, built completely with **JavaScript** (React, Vite, Tailwind CSS, Node.js, Express.js, MongoDB, Mongoose, and Razorpay Test Mode).

It is cleanly structured so a second-year CSE student can easily understand, extend, and present every part of the system — from authentication and cart synchronization to atomic inventory updates, server-side Razorpay signature verification, order tracking, and admin analytics.

---

## Key Features

### Customer Storefront
- **Homepage**: Auto-playing promotional hero carousel, category browser, trending deals, split coupon banners, best sellers, trust strip, and newsletter signup.
- **Navigation**: Sticky navbar with live debounced search suggestions, category quick bar, account dropdown, wishlist badge, cart badge, and responsive mobile drawer.
- **Product Discovery**: Search, category filter, price range presets, star rating filter, in-stock filter, sort by popularity/newest/price/rating/discount, and pagination.
- **Product Details**: Multiple image gallery, pricing & MRP savings, live stock badge, quantity picker, Add to Cart, Buy Now, wishlist toggle, specifications table, and customer reviews with Verified Buyer badges.
- **Shopping Cart**: Guest cart in `localStorage` that automatically merges into the user's persistent MongoDB cart upon login; quantity controls, coupons (`KHAREEDO10`, `KHAREEDO200`, `BIGSAVE15`), free delivery tracker, and server-side total calculation.
- **Checkout & Payments**: Saved/inline shipping address selection, Razorpay Test Mode hosted checkout modal (card details never touch our server), Cash on Delivery (COD), idempotency key to prevent duplicate orders, server-side HMAC-SHA256 payment verification, atomic stock reservation with automatic rollback, and success/failure pages.
- **Order Management**: Order history with status filters (`Pending`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`), visual tracking timeline, printable invoice view, and customer cancellation with automatic stock restoration.
- **Account & Auth**: Registration, login, logout, password recovery flow (demo reset link shown when SMTP isn't configured), profile editing, change password, and full address book management.

### Admin Dashboard (`/admin`)
- Strictly restricted to `role === "admin"` accounts on both frontend routes and backend API middleware.
- **Overview**: Sales KPI cards, Recharts monthly revenue area chart, orders-by-status bar chart, recent orders table, and low-stock alert panel.
- **Products**: Full CRUD modal with multiple image URLs, highlights, `Key: Value` specifications, pricing/MRP, stock, and storefront badges.
- **Categories**: Full CRUD with deletion safeguard if products belong to the category.
- **Inventory**: Inline stock adjustment with Low Stock / Out of Stock filters.
- **Orders**: Search, status filtering, and lifecycle status updates with server-enforced valid transitions and automatic stock restoration on cancellation.
- **Users**: Search registered users, inspect order counts/spending, toggle roles and account status (prevents admin self-lockout).

---

## Architecture Overview

```text
Khareedo.com/
├── .env.example                 # Combined environment reference
├── README.md                    # Documentation & setup guide
├── backend/                     # Node.js + Express + Mongoose REST API
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── server.js            # Connects MongoDB and starts Express
│   │   ├── app.js               # Middleware, CORS, Helmet, rate limits, routes
│   │   ├── config/              # Env config, MongoDB connection, Razorpay SDK
│   │   ├── models/              # User, Category, Product, Cart, Wishlist, Order, Payment, Review
│   │   ├── middleware/          # protect, adminOnly, asyncHandler, global errorHandler
│   │   ├── services/            # pricingService, paymentService, inventoryService, orderService, tokenService
│   │   ├── controllers/         # Business logic grouped by feature
│   │   ├── routes/              # Express REST route modules
│   │   ├── utils/               # ApiError & input validators
│   │   └── seeds/seed.js        # Sample catalog, demo accounts, reviews & historical orders
│   └── tests/                   # Node built-in unit & checkout-flow tests
└── frontend/                    # React 18 + Vite + Tailwind CSS
    ├── .env.example
    ├── package.json
    ├── index.html
    └── src/
        ├── services/api.js      # Axios client with credentials & JWT support
        ├── context/             # AuthContext, CartContext, WishlistContext, ToastContext
        ├── utils/               # Currency/date formatters, Razorpay loader, SVG fallback image
        ├── components/          # Layout, common UI states, ProductCard, Filters, Home sections
        └── pages/               # Customer pages + pages/admin/* dashboard
```

---

## Database Models (MongoDB / Mongoose)

1. **User**: Profile, hashed password (`bcryptjs`), role (`customer` / `admin`), active status, embedded `addresses[]`, hashed password reset token + expiry.
2. **Category**: Name, unique slug, description, image URL, active flag.
3. **Product**: Name, slug, SKU, brand, category ref, description, highlights, `specifications[{key, value}]`, `images[]`, MRP, selling price, computed discount %, stock, low-stock threshold, ratings & sold count.
4. **Cart**: One persistent cart per user with product refs, quantities, and active coupon code.
5. **Wishlist**: One persistent wishlist per user referencing saved products.
6. **Order**: Unique order number, user ref, item snapshots, shipping address snapshot, payment method/status, order status, server-computed pricing breakdown, `idempotencyKey`, `inventoryDeducted` flag, status timeline.
7. **Payment**: Payment ledger referencing Order & User, Razorpay IDs/signature, amount, currency, status, verified timestamp. *(Never stores raw card numbers or CVVs.)*
8. **Review**: Product ref, user ref (unique pair), star rating (1–5), title, comment, `isVerifiedPurchase` badge.

---

## Key REST API Endpoints

| Group | Method & Path | Description |
| :--- | :--- | :--- |
| Health | `GET /api/health` | API status check |
| Auth | `POST /api/auth/register` | Create customer account |
| Auth | `POST /api/auth/login` | Sign in & set session cookie + JWT |
| Auth | `POST /api/auth/logout` | Clear session cookie |
| Auth | `GET /api/auth/me` | Get authenticated user |
| Auth | `POST /api/auth/forgot-password` | Generate reset token (returns demo link in dev mode) |
| Auth | `POST /api/auth/reset-password/:token` | Reset password with valid token |
| Users | `PUT /api/users/profile` | Update name & phone |
| Users | `GET/POST/PUT/DELETE /api/users/addresses` | Manage shipping addresses |
| Categories | `GET /api/categories` | List categories with product counts |
| Products | `GET /api/products` | Filter, search, sort & paginate products |
| Products | `GET /api/products/suggestions?q=` | Instant navbar search suggestions |
| Products | `GET /api/products/:idOrSlug` | Product detail + related items |
| Reviews | `GET/POST/DELETE /api/products/:id/reviews` | Product reviews & auto rating recalculation |
| Cart | `GET /api/cart` | Server-priced user cart |
| Cart | `POST /api/cart/items` | Add item (stock checked) |
| Cart | `PUT /api/cart/items/:productId` | Update quantity |
| Cart | `POST /api/cart/coupon` | Apply/remove promo coupon |
| Cart | `POST /api/cart/merge` | Sync guest cart on login |
| Wishlist | `GET /api/wishlist` | Saved wishlist products |
| Wishlist | `POST /api/wishlist/:productId/toggle` | Add/remove wishlist item |
| Orders | `GET /api/orders/payment-config` | Tells frontend if Razorpay keys are active |
| Orders | `POST /api/orders/checkout` | Create COD or Razorpay order (idempotent) |
| Orders | `POST /api/orders/verify-payment` | Verify Razorpay HMAC signature & reserve stock |
| Orders | `GET /api/orders/my-orders` | Customer order history |
| Orders | `GET /api/orders/:orderId` | Order detail + payment receipt |
| Orders | `POST /api/orders/:orderId/cancel` | Cancel eligible order & restore stock |
| Admin | `GET /api/admin/stats` | Sales KPIs, charts, low-stock & recent orders |
| Admin | `GET/PATCH /api/admin/orders` | List orders & update lifecycle status |
| Admin | `PATCH /api/admin/inventory/:productId` | Quick inline stock update |
| Admin | `GET/PATCH /api/admin/users` | Manage user roles & access |

---

## Local Setup Instructions

### Prerequisites
- **Node.js** v18 LTS or newer (includes `npm` and built-in `node --test`)
- **MongoDB**: either local MongoDB Community Server OR a free **MongoDB Atlas** cluster
- **Razorpay Test Account** *(optional for COD demo, required for online test checkout)*

### 1. Configure Backend Environment
```bash
cd backend
cp .env.example .env
```
*(On Windows PowerShell: `Copy-Item .env.example .env`)*

Edit `backend/.env`:
- `MONGODB_URI`: keep `mongodb://127.0.0.1:27017/khareedo` for local MongoDB, or paste your MongoDB Atlas connection string.
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`:
  1. Sign in to https://dashboard.razorpay.com/ and switch the toggle to **Test Mode**.
  2. Go to **Settings → API Keys → Generate Test Key**.
  3. Paste both values into `backend/.env`.
  4. *(If left empty, Khareedo.com runs smoothly with Cash on Delivery and displays setup guidance on the Razorpay option.)*

### 2. Configure Frontend Environment
```bash
cd ../frontend
cp .env.example .env
```
*(Default `VITE_API_URL=http://localhost:5000/api` works out of the box.)*

### 3. Install Dependencies
Open two terminals (or run sequentially):
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 4. Seed Sample Data & Demo Accounts
Make sure MongoDB is running, then run:
```bash
cd backend
npm run seed
```
This populates **11 categories**, **54 products** (including Adidas Samba, Nike Air Force 1, Air Jordan 1, Nike Dunk Low, Puma One8, Puma Suede, Ultraboost, full Clothing section, 5G mobiles, tablets, TWS earbuds, 4K smart TV, gaming monitors/controllers/mice, kitchen appliances, sofas, office chairs, and low-stock alerts), **5 verified reviews**, **7 sample orders** spanning multiple months (so revenue charts look populated immediately), and **demo accounts**:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `customer@khareedo.com` | `Customer@123` |
| **Admin** | `admin@khareedo.com` | `Admin@123` |

*(You can also click the quick-fill demo buttons on the `/login` page.)*

### 5. Start Both Servers
Terminal 1 (Backend):
```bash
cd backend
npm run dev
```
Runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```
Opens at `http://localhost:5173`.

### 6. Run Automated Backend Tests
```bash
cd backend
npm test
```
Tests cover:
- Server-side pricing, MRP discount, free delivery threshold, and coupon rules (`pricingService.test.js`)
- Razorpay HMAC-SHA256 signature verification, tampering rejection, and paise conversion (`paymentService.test.js`)
- Order number generation, status lifecycle transitions, and cancellation rules (`orderService.test.js`)
- Atomic inventory reservation, rollback on multi-item insufficient stock, and cancellation restoration (`checkoutFlow.test.js`)

---

## Promo Coupon Codes (Server-Verified)

| Code | Offer | Minimum Subtotal |
| :--- | :--- | :--- |
| `KHAREEDO10` | 10% off (max ₹1,000) | ₹499 |
| `KHAREEDO200` | Flat ₹200 off | ₹1,499 |
| `BIGSAVE15` | 15% off (max ₹2,000) | ₹2,999 |

---

## Step-by-Step College Exhibition Demo Script

1. **Storefront Showcase**: Open `/` — show the hero carousel, category cards, trending deals, and live search bar suggestions (type `headphones`).
2. **Product Discovery**: Navigate to `/products`, filter by category, price range, and rating, then sort by price.
3. **Product Details & Wishlist**: Open any product, browse multiple images, check specifications & verified reviews, and save to Wishlist.
4. **Auth & Cart Sync**: Add items to cart as a guest, then go to `/login` and click the **Customer Demo** button — watch your guest cart automatically merge into MongoDB.
5. **Coupons & Checkout**: On `/cart`, apply `KHAREEDO10` and verify server-calculated totals. Go to `/checkout`, select/add an address, and place an order with **Razorpay Test Mode** (or **COD**).
6. **Order Tracking & Cancellation**: View `/orders` and `/orders/:id` to show the tracking timeline, printable invoice, and cancellation with automatic stock restoration.
7. **Admin Console**: Sign out, sign in with the **Admin Demo** account, and walk through `/admin`:
   - Revenue area chart & orders-by-status bar chart
   - Low-stock alert panel
   - Creating/editing a product & adjusting stock inline in Inventory
   - Updating an order's status from `Confirmed` → `Shipped` → `Delivered`
   - Managing user roles/access

---

## Security Practices Implemented
- Passwords hashed with `bcryptjs` (never stored or returned in plain text).
- Authenticated sessions via HTTP-only cookie + JWT verification middleware.
- Admin routes protected by `protect` + `adminOnly` middleware.
- All prices, coupons, delivery fees, and totals calculated exclusively on the server.
- Razorpay signatures verified with constant-time `crypto.timingSafeEqual` over HMAC-SHA256.
- No raw card details collected, logged, or stored anywhere.
- Atomic conditional stock updates (`stock >= qty`) prevent overselling under concurrent requests.
- Sparse unique `idempotencyKey` prevents duplicate orders from double-clicks or retries.
- Rate limiting on auth endpoints and HTTP security headers via `helmet`.


---

## Live Deployment on Render (Free Tier)

This project includes [`render.yaml`](./render.yaml) and [`frontend/public/_redirects`](./frontend/public/_redirects) so it is ready to deploy on **Render** with **MongoDB Atlas**.

1. **Create MongoDB Atlas (Free M0)**:
   - Sign up at https://www.mongodb.com/cloud/atlas, create a free cluster, add a database user, allow Network Access (`0.0.0.0/0`), and copy your `MONGODB_URI` connection string (include `/khareedo` before `?retryWrites`).
2. **Push this project to GitHub** (`.gitignore` excludes `node_modules/`, `.env`, and `dist/`).
3. **Deploy on Render**:
   - Either use **New → Blueprint** on Render (auto-detects `render.yaml`), OR create two services manually:
     - **Backend (Web Service)**: Root Dir `backend`, Build `npm install`, Start `npm start`, Health Check `/api/health`.
     - **Frontend (Static Site)**: Root Dir `frontend`, Build `npm install && npm run build`, Publish Dir `dist`, Rewrite rule `/*` → `/index.html`.
4. **Set Environment Variables**:
   - Backend: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend Render URL), and optional `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`.
   - Frontend: `VITE_API_URL=https://<your-backend>.onrender.com/api`, `VITE_APP_NAME=Khareedo.com`.
5. **Seed sample products & demo accounts**:
   - In Render Backend **Shell** (or locally with Atlas `MONGODB_URI` set), run `npm run seed`.
6. **Note on Free Tier**: Render free web services sleep after ~15 min of inactivity; the first request after sleep takes ~30–50 seconds to wake up.


---

## Duplicate-Free 120-Product Catalog Script

To add or refresh all **12 categories and 120 unique products** (10 per category) **without duplicating records or deleting existing users/orders**:

- **Local CLI**:
  ```bash
  cd backend
  npm run seed:catalog
  ```
- **Render (No Shell needed)**:
  Open `https://<your-backend-url>/api/seed-catalog?key=<SEED_SECRET>` once in your browser (default key for demo: `khareedo-init-2026`).
  Running it multiple times performs MongoDB `upsert` by unique `slug` / `sku` and never duplicates products or wipes customer orders.
