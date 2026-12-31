# Kyraa Style - Premium Indian Ethnic Fashion E-Commerce

A modern, cloud-based Indian couture fashion e-commerce platform built with React, Node.js, Express, MongoDB Atlas, and Cloudinary.

---

## 1. Project Architecture

The repository is organized into three independent applications:

```text
header/
├── frontend/                     # Customer-facing shopping storefront (React + Vite + Tailwind)
│   ├── src/                      # Pages, components, contexts, API services
│   ├── public/                   # Static assets, local fallbacks
│   ├── index.html                # Main HTML entry
│   ├── .env                      # Frontend environment config
│   ├── .env.example              # Template config
│   └── package.json              # Frontend dependencies & scripts
│
├── backend/                      # Cloud-based REST API service (Node.js + Express + Mongoose)
│   ├── src/
│   │   ├── config/               # MongoDB Atlas and Cloudinary configurations
│   │   ├── models/               # Mongoose schemas (Product, Category)
│   │   ├── controllers/          # Business logic (products, categories, uploads)
│   │   ├── routes/               # Express REST API routes
│   │   ├── middleware/           # Error handler, validation
│   │   ├── services/             # Cloudinary upload/delete services
│   │   ├── scripts/              # Migration pipeline (migrateData.js)
│   │   └── server.js             # Express app entry
│   ├── uploads/                  # Temporary upload staging
│   ├── .env                      # Backend credentials & connection strings
│   ├── .env.example              # Template config
│   └── package.json              # Backend dependencies & scripts
│
├── admin/                        # Future Admin Management Portal scaffold
│   └── README.md                 # Scaffold documentation & roadmap
│
├── .gitignore                    # Root gitignore protecting credentials & node_modules
└── README.md                     # Root project documentation
```

---

## 2. Quick Start Guide

### Step 1: Start the Backend (Port 5000)
```bash
cd backend
npm install
npm run dev
```
The backend requires Node.js 20.19.0 or newer.
* **Health Check**: `http://localhost:5000/api/health`
* **Categories API**: `http://localhost:5000/api/categories`
* **Products API**: `http://localhost:5000/api/products?category=lehengas`

### Step 2: (Optional) Run Database Migration
Populate or update MongoDB Atlas with all 80 luxury products across 8 categories:
```bash
cd backend
npm run migrate
```

### Step 3: Start the Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## 3. Environment Variables Configuration

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

MONGODB_URI=<your MongoDB connection string>
JWT_SECRET=<random secret with at least 32 characters>
USE_CLOUDINARY_UPLOADS=false
COOKIE_SAME_SITE=lax

# Cashfree (configure credentials on the backend host)
CASHFREE_APP_ID=<your Cashfree app ID>
CASHFREE_SECRET_KEY=<your Cashfree secret key>
CASHFREE_ENV=sandbox
ENABLE_COD=true

# Order confirmations and account email (Resend HTTPS API)
RESEND_API_KEY=<your Resend API key>
EMAIL_FROM=<verified sender address>
# Legacy compatibility only: accepted as an API key when it starts with re_
SMTP_PASSWORD=<your Resend API key>

# Optional pricing settings
FREE_SHIPPING_THRESHOLD=5000
SHIPPING_FEE=199
ORDER_COUPON_CODE=KYRAA10
ORDER_COUPON_PERCENT=10
```

### Frontend (`frontend/.env.local` for local development)
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

Copy `backend/.env.example` to `backend/.env` and set your own credentials before running the API. Configure `FRONTEND_URL` with the exact deployed storefront origin (and `COOKIE_SAME_SITE=none` when the API is hosted on a different site; HTTPS is required in that case). MongoDB Atlas transactions are required when finalizing orders. Run the existing product migration if the database does not yet contain the storefront products.

### Google sign-in
Set `VITE_GOOGLE_CLIENT_ID` in `frontend/.env.local` for local development and in the storefront project's Vercel environment variables for production. Set the matching OAuth 2.0 Web client ID on the backend host as `GOOGLE_CLIENT_ID`. Because Vite embeds `VITE_*` variables at build time, redeploy the Vercel project after changing the value. In Google Cloud Console, add these exact origins under **Authorized JavaScript origins**: `http://localhost:3000`, `https://kyraastyle.com`, and your deployed Vercel storefront origin (`https://<your-project>.vercel.app`, replace with the actual Vercel domain). If the OAuth consent screen is in **Testing** mode, add each person who needs to sign in under **Test users**. The consent screen must be published for public customer sign-in.
The admin dashboard requires signing in with the backend's `ADMIN_PASSWORD` (at least 12 characters; set in `backend/.env` locally and in the backend host's environment variables in production). Local image uploads are stored in `backend/uploads`; include this directory in the deployment artifact or mount persistent storage on the backend host so uploaded images survive redeploys.
Order line items are stored as immutable snapshots embedded in each MongoDB order document; the customer's mutable bag is stored in the `bag_items` collection.
If any MongoDB URI previously committed in documentation is still active, rotate its database credentials before deployment.

---

## 4. API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System health check & MongoDB connection status |
| `GET` | `/api/categories` | Fetch all 8 categories with live item counts |
| `GET` | `/api/categories/:slug` | Fetch specific category metadata |
| `GET` | `/api/products` | Query products with category, price, size, fabric, and sorting |
| `GET` | `/api/products/:id` | Fetch product by unique ID or MongoDB `_id` |
| `GET` | `/api/products/slug/:slug` | Fetch single product by URL slug |
| `GET` | `/api/products/:id/related` | Fetch related products from same category |
| `POST` | `/api/products` | Create a new product (Admin) |
| `PUT` | `/api/products/:id` | Update product details (Admin) |
| `DELETE`| `/api/products/:id` | Delete product (Admin) |
| `POST` | `/api/upload` | Upload image to Cloudinary folder (Admin) |
| `DELETE`| `/api/upload/:publicId` | Delete asset from Cloudinary (Admin) |
| `POST` | `/api/auth/register` | Register a customer |
| `POST` | `/api/auth/login` | Sign in with a rate-limited password endpoint |
| `POST` | `/api/auth/logout` | Clear the customer session cookie |
| `GET` | `/api/auth/me` | Get the signed-in customer |
| `GET/POST/PUT/DELETE` | `/api/bag` | Read and update the signed-in bag |
| `POST` | `/api/bag/merge` | Merge a guest bag after sign-in |
| `POST` | `/api/bag/quote` | Validate guest bag prices and coupon |
| `GET/POST/PUT/DELETE` | `/api/addresses` | Manage saved delivery addresses |
| `POST` | `/api/orders/create` | Revalidate price and stock and create a pending order |
| `POST` | `/api/payments/create` | Create Cashfree payment or place a COD order |
| `POST` | `/api/payments/verify` | Verify a Cashfree payment and finalize an order |
| `POST` | `/api/payments/fail` | Record a failed Cashfree attempt |
| `GET` | `/api/payments/options` | Get enabled payment methods |
| `GET` | `/api/orders/:id` | Read the signed-in customer's order |

---

## 5. Security & Best Practices
* **No Exposed Credentials**: Secrets are strictly kept in `backend/.env` and excluded from version control via `.gitignore`.
* **Zero UI Disruption**: The customer experience, typography, animations, shopping bag, and responsive design remain 100% identical.
* **Fault-Tolerant Data Flow**: If the backend is restarting or under maintenance, the frontend automatically falls back to cached data, guaranteeing 100% uptime for shoppers.

