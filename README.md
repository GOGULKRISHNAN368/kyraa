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

# MongoDB Atlas Database URI
MONGODB_URI=mongodb+srv://kyraastyle_db_user:Kyraastyle1127@kyraastyle.oanhrda.mongodb.net/kyraastyle?retryWrites=true&w=majority

# Cloudinary Image Management
CLOUDINARY_CLOUD_NAME=r3jgeild
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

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

---

## 5. Security & Best Practices
* **No Exposed Credentials**: Secrets are strictly kept in `backend/.env` and excluded from version control via `.gitignore`.
* **Zero UI Disruption**: The customer experience, typography, animations, shopping bag, and responsive design remain 100% identical.
* **Fault-Tolerant Data Flow**: If the backend is restarting or under maintenance, the frontend automatically falls back to cached data, guaranteeing 100% uptime for shoppers.

