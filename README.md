# 🌱 FarMart - Farmer to Buyer Marketplace

A complete production-ready marketplace platform where farmers can sell directly to buyers.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Git

---

## 📦 Installation

### 1. Clone / Extract the project
```bash
cd farmart
```

### 2. Setup Backend
```bash
cd server
npm install
```

Create `.env` file in `server/`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/farmart
JWT_SECRET=farmart_super_secret_jwt_key_2026
RAZORPAY_KEY_ID=rzp_test_YOUR_KEY_ID
RAZORPAY_KEY_SECRET=YOUR_KEY_SECRET
CLIENT_URL=http://localhost:5173
```

### 3. Seed Database (Demo Data)
```bash
cd server
node seed.js
```

This creates:
- 🛒 **Buyer Account**: `buyer@demo.com` / `demo1234`
- 🌾 **Seller Account**: `seller@demo.com` / `demo1234`
- 12 demo products in the marketplace

### 4. Setup Frontend
```bash
cd ../client
npm install
```

### 5. Run Both Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
# Runs on http://localhost:5000
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

---

## 💳 Razorpay Setup (Test Mode)

1. Go to [https://dashboard.razorpay.com/](https://dashboard.razorpay.com/)
2. Sign up for a free account
3. Go to **Settings → API Keys**
4. Generate Test API keys
5. Copy `Key ID` and `Key Secret` to your `.env` file

> **Without Razorpay keys**: The app will fall back to a demo payment simulation.

---

## 🎯 Features

### Buyer
- Browse & search marketplace
- Filter by category, price, rating
- Add to cart / wishlist
- Checkout with Razorpay
- Order tracking
- Loyalty points system
- Review products

### Seller
- Add/Edit/Delete products
- Upload product images
- View all orders with buyer details
- Revenue analytics with charts
- Inventory management & low stock alerts
- Real-time order notifications

### System
- JWT authentication
- Role-based access control
- Real-time updates via Socket.io
- Image upload with Multer
- Stock auto-deduction on purchase

---

## 🏗️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite + Tailwind CSS |
| Animations | Framer Motion |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Payments | Razorpay |
| Charts | Recharts |
| Real-time | Socket.io |
| Icons | Lucide React |

---

## 📁 Structure

```
farmart/
├── server/
│   ├── models/         # MongoDB schemas
│   ├── routes/         # API endpoints
│   ├── middleware/      # Auth + upload
│   ├── uploads/        # Product images
│   ├── seed.js         # Demo data
│   ├── index.js        # Entry point
│   └── .env
└── client/
    └── src/
        ├── pages/
        │   ├── landing/    # Landing page
        │   ├── auth/       # Login/Register
        │   ├── buyer/      # All buyer pages
        │   └── seller/     # All seller pages
        ├── context/        # Auth + Cart state
        └── utils/          # API client
```

---

## 🔗 API Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Add product (seller) |
| GET | `/api/cart` | Get cart |
| POST | `/api/cart/add` | Add to cart |
| POST | `/api/orders` | Create order |
| GET | `/api/orders/my-orders` | Buyer orders |
| GET | `/api/orders/seller-orders` | Seller orders |
| POST | `/api/payment/create-order` | Razorpay order |
| POST | `/api/payment/verify` | Verify payment |

---

## 🌿 Demo Flow

1. **Open** `http://localhost:5173`
2. **Login as Seller** → Add a product → See it in marketplace
3. **Login as Buyer** → Browse → Add to cart → Checkout → Pay
4. **Back as Seller** → See order with buyer's name in Orders section

Made with 🌱 for farmers and buyers.
