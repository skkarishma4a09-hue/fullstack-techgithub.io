# AuraStore - Advanced Full-Stack E-Commerce Platform

A high-performance, responsive full-stack e-commerce web platform engineered with real-time REST API synchronization, dynamic product catalog, multi-stage checkout, interactive order tracking & Thank-You pipeline, tax invoices, and an administrative back-office portal.

---

## 🌟 Key Features

### 🛒 Shopping Experience
- **Dynamic Product Catalog**: Filter by Category (Electronics, Fashion, Home, Beauty, Sports, Accessories), instant search with debounced filtering, multi-criteria sorting (low-to-high, high-to-low, newest, top rated).
- **Interactive Product Details**: High-resolution image showcases, pricing discount badges, customer star ratings, verified customer reviews feed, live stock indicator, and real-time review submissions synced to the backend.
- **Cart & Line Item Management**: Instant quantity modifiers, item removal, live order subtotal, dynamic sales tax (8%), shipping calculation (free over $100), and coupon promo codes (`AURA10`, `THANKYOU15`, `WELCOME20`).
- **Wishlist & Saved Items**: 1-click wishlist toggle with immediate "Move to Cart" action.

### 💳 Checkout & Thank-You Confirmation Pipeline
- **Multi-Step Checkout**: Customer contact & shipping address capture with live input validation and immediate REST order submission.
- **Payment Method Selection**: Demo Credit/Debit Card payment or Cash on Delivery (COD).
- **Interactive Thank-You Page**: Live backend-verified order summary (`/api/thank-you/:orderNumber`), step-by-step shipment progress tracking with animated timeline, printable invoice access, and dynamic copy-to-clipboard tracking codes.
- **Official Tax Invoice**: Instant printable order receipt with unique tracking ID (`ORD-YYYYMMDD-XXXX`), seller tax registration, line item breakdown, and PDF export support.

### 🔐 Authentication & Role-Based Access Control (RBAC)
- **User Sign-up & Sign-in**: Secure password hashing with JWT / session management.
- **Pre-configured Demo Accounts**:
  - **Admin User**: `admin@aurastore.com` | Password: `password123`
  - **Customer User**: `john@aurastore.com` | Password: `password123`
- **Customer Profile**: Personal shipping address book, order history tracker, password manager.

### 🛡️ Administrator Portal
- **Executive Analytics Dashboard**: Gross Revenue, Total Orders, Active Catalog Items, Registered Customers, Low Stock Alerts, and Recent Orders.
- **Product Inventory Management**: Full CRUD (Create, Read, Update, Delete) with image presets and real-time stock replenishment buttons (`+10`, `+20` units).
- **Order Fulfillment**: Filter orders by status (`Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`) and trigger status updates.
- **Customer Directory**: Manage customer roles (promote/demote) and account activation status.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Tailwind CSS, Lucide Icons, Vite |
| **Backend Engine** | Node.js Express REST API v2.4 + Python Flask with Flask-SQLAlchemy support |
| **Database & State** | SQLite relational schemas + In-Memory Fast Cache with persistent LocalStorage fallback |

---

## 🚀 How to Run Locally

### 1. Full-Stack Development (Express + Vite)
```bash
npm install
npm run dev
```

### 2. Production Bundle
```bash
npm run build
npm start
```

