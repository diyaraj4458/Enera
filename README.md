# Enera — Enjoying Era Shopping

> An AI-powered, full-stack MERN e-commerce platform designed for modern commerce, featuring persistent MongoDB carts and wishlists, HTTP-only cookie JWT authentication, role-based admin analytics, DummyJSON catalog seeding, and a grounded Google Gemini AI shopping concierge.

---

## Key Features

- **Modern Storefront & Catalog**
  - Responsive homepage with Hero banner, category showcase, Featured, Trending, and Personalized Recommendations.
  - Full catalog page with debounced keyword search, category & price-range filtering, multi-option sorting, and pagination.
  - Product detail pages with multi-image gallery, specifications table, live stock indicators, and verified user reviews.
- **Persistent Cart & Wishlist (MongoDB)**
  - Real-time stock validation, quantity updates, automatic shipping/tax calculations, and empty-state UX.
  - Wishlist with one-click **Move to Cart** persisted across sessions.
- **Secure Authentication & User Profiles**
  - JWT stored in `httpOnly` cookies (`bcryptjs` password hashing, strict password strength rules, rate limiting, and NoSQL sanitization).
  - Profile management (explicitly protected against role escalation) and complete order history.
- **Checkout & Order Confirmation**
  - Supports **Cash on Delivery (COD)** and clearly labeled **Simulated Test Checkout** (no real card charges processed).
  - Atomic stock decrementing on order placement and detailed order confirmation receipts.
- **Enera AI Shopping Concierge (Google Gemini + Smart Catalog Fallback)**
  - Grounded exclusively in live MongoDB product data so prices, availability, and specs are never hallucinated.
  - Recommends products by budget (e.g., *"Suggest a laptop for programming under ₹60,000"*), compares products, and renders clickable product mini-cards inside the chat drawer.
  - Includes a deterministic catalog-aware fallback mode if `GEMINI_API_KEY` is not yet configured.
- **Admin Dashboard (Role-Protected)**
  - Sales KPIs (revenue, average order value, order counts, shopper count), low-stock inventory alerts, quick stock adjustment, full product CRUD modal, and live order status updates.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS v4, React Router DOM v7, Redux Toolkit, Axios, Lucide React |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Security** | `helmet`, `express-rate-limit`, `express-validator`, `cookie-parser`, CORS with credentials, input sanitization |
| **AI & Data** | Google Gemini API (`@google/genai`), DummyJSON external product import |

---

## Project Structure

```text
shop-enjoy/
├── backend/
│   ├── config/          # MongoDB connection setup
│   ├── controllers/     # Auth, Product, Cart, Wishlist, Order, Admin, AI controllers
│   ├── middleware/      # JWT protect/roles, rate limiters, sanitizer, error handler
│   ├── models/          # User, Product, Cart, Wishlist, Order, Review schemas
│   ├── routes/          # Express REST route definitions
│   ├── scripts/         # Database seed script (DummyJSON + curated catalog)
│   ├── services/        # Gemini AI grounding service & catalog seed service
│   ├── utils/           # ApiError, asyncHandler, JWT/cookie helpers
│   ├── validators/      # express-validator request schemas
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/  # Navbar, Footer, ProductCard, AiAssistantDrawer, Toasts, etc.
    │   ├── features/    # Catalog filter presets & AI quick prompts
    │   ├── hooks/       # useToast, useDebounce
    │   ├── layouts/     # MainLayout
    │   ├── pages/       # Home, Products, Detail, Cart, Wishlist, Auth, Profile, Checkout, OrderSuccess, Admin
    │   ├── redux/       # Store + auth, cart, wishlist, toast, ai slices
    │   ├── services/    # Axios instance with credentials
    │   └── utils/       # Currency (INR) & date formatting helpers
    ├── .env.example
    └── vite.config.js
```

---

## Setup & Installation

### 1. Prerequisites
- **Node.js** v18+ (tested on v24.x)
- **MongoDB** Community Server running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)
- Optional: **Google Gemini API Key** from Google AI Studio

### 2. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Variable Setup
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5005
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/enera_ecommerce
JWT_SECRET=replace_with_a_strong_random_secret_min_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://localhost:5174
GEMINI_API_KEY=your_google_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
ADMIN_EMAILS=yadi.raj1115@gmail.com
```
*(Optional)* Create `frontend/.env` from `frontend/.env.example` if deploying to a separate domain (`VITE_API_URL=https://your-api-domain/api`). Locally, `vite.config.js` proxies `/api` directly to `http://localhost:5005`.

### 4. MongoDB & Seed Data Setup
Ensure MongoDB is running, then run the seed script to import DummyJSON + curated Enera products:
```bash
cd backend
npm run seed
```
*(Use `npm run seed -- --reset` to re-seed products, or `npm run seed -- --reset --fresh` to wipe all accounts, orders, carts, and wishlists as well.)*

### 5. Gemini API Setup
1. Visit [Google AI Studio](https://aistudio.google.com/) and create an API key.
2. Paste it into `GEMINI_API_KEY` inside `backend/.env`.
3. Never place `GEMINI_API_KEY` inside `frontend/`. All AI calls are routed securely through `POST /api/ai/chat`.
4. If `GEMINI_API_KEY` is omitted, Enera automatically switches to **Smart Catalog Mode**, providing grounded catalog recommendations and comparisons without crashing.

### 6. Run Frontend & Backend
Open two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Open `http://localhost:5174` in your browser.

---

## Admin Account Setup

1. Add your admin email(s) to `ADMIN_EMAILS` in `backend/.env` (e.g., `ADMIN_EMAILS=yadi.raj1115@gmail.com`).
2. Register on `/register` with that email and your chosen password — you will automatically be assigned `role: "admin"`.
3. Alternatively, promote any existing registered user via CLI:
   ```bash
   cd backend
   npm run make-admin -- user@example.com
   ```
4. Sign in as **Admin** to access the **Admin Command Center** (`/admin`) from the top navigation bar, including Accounts & Purchases inspection, Active Carts/Wishlists visibility, Products & Inventory, Orders, and the Live API Explorer.

---

## API Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new customer account (sets `httpOnly` JWT cookie)
- `POST /api/auth/login` — Authenticate and receive `httpOnly` JWT cookie
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Fetch authenticated user profile
- `PUT /api/auth/profile` — Update name, phone, and shipping address (role cannot be modified)

### Products (`/api/products`)
- `GET /api/products` — Query products (`search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`, `featured`, `trending`)
- `GET /api/products/categories` — List categories with product counts
- `GET /api/products/:id` — Get product details, reviews, and related items
- `POST /api/products` *(Admin)* — Create a product
- `PUT /api/products/:id` *(Admin)* — Update a product / inventory
- `DELETE /api/products/:id` *(Admin)* — Delete a product
- `POST /api/products/:id/reviews` *(Protected)* — Add or update a verified review

### Cart & Wishlist (`/api/cart`, `/api/wishlist`)
- `GET /api/cart` — Fetch persisted cart with computed subtotal, shipping, tax, and total
- `POST /api/cart` — Add item to cart with stock validation
- `PUT /api/cart/:productId` — Update item quantity (`0` removes item)
- `DELETE /api/cart/:productId` — Remove item from cart
- `GET /api/wishlist` — Fetch saved wishlist items
- `POST /api/wishlist` — Save product to wishlist
- `DELETE /api/wishlist/:productId` — Remove product from wishlist

### Orders & Admin (`/api/orders`, `/api/admin`)
- `POST /api/orders` — Create order from cart (`COD` or `TEST_CARD`), decrement stock atomically, clear cart
- `GET /api/orders/my-orders` — List signed-in user's orders
- `GET /api/orders/:id` — Get order details (owner or admin)
- `PUT /api/orders/:id/cancel` — Cancel a `Pending`/`Processing` order and restore stock
- `GET /api/admin/dashboard` *(Admin)* — Revenue, top sellers, active carts/wishlists, low-stock alerts
- `GET /api/admin/users` *(Admin)* — List all accounts with orders, purchased items, active carts, and wishlists
- `PUT /api/admin/users/:id/role` *(Admin)* — Update user role (`user` / `admin`)
- `GET /api/admin/orders` *(Admin)* — List all customer orders
- `PUT /api/admin/orders/:id` *(Admin)* — Update order fulfillment status
- `POST /api/admin/import-external` *(Admin)* — Sync catalog products live from DummyJSON API

### AI Assistant (`/api/ai`)
- `POST /api/ai/chat` — Send prompt + conversation history for Gemini-grounded shopping advice
- `GET /api/ai/recommendations` — Personalized product picks based on cart/wishlist activity

---

## Screenshots

> Add screenshots of your running Enera deployment here before publishing your portfolio:
> - `docs/screenshots/home.png` — Home Page & Hero Banner
> - `docs/screenshots/catalog.png` — Filtered Product Catalog
> - `docs/screenshots/ai-assistant.png` — Enera AI Shopping Concierge Drawer
> - `docs/screenshots/admin-dashboard.png` — Admin Analytics & Inventory Dashboard

---

## Future Improvements

- Real payment gateway integration (Razorpay / Stripe test mode webhooks).
- Cloud image uploads via Cloudinary for admin product management.
- Email order confirmations and password reset flow.
- Multi-currency switcher and coupon/promo code engine.
