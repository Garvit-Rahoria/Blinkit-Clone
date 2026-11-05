# 🛒 Blinkit Clone - Full-Stack 10-Minute Grocery Platform

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.2-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-24-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-5.1-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/MongoDB_Atlas-8.12-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Razorpay-Integrated-02042B?style=for-the-badge&logo=razorpay&logoColor=white" alt="Razorpay" />
</p>

---

## 📌 Overview

A production-ready, full-stack **Quick-Commerce Grocery Delivery Web Application** inspired by **Blinkit**, engineered to deliver instant 10-minute grocery shopping experiences. Built with a clean **monorepo architecture** featuring a high-performance **React 19 + Vite** client and a robust **Node.js + Express + MongoDB Atlas** cloud backend.

---

## 🚀 Key Features

### 🛍️ 1. Customer Storefront
- **Dynamic Catalog & Filtering:** Real-time multi-category navigation (Dairy & Bread, Snacks & Drinks, Instant Food, Cleaning, Personal Care), instant live search, and smooth responsive carousels.
- **Persistent Cart System:** LocalStorage & server sync with real-time quantity adjustments, free delivery progress, and grand total calculations.
- **Coupon & Discount Engine:** Promotional coupon system (e.g. `BLINKIT50`) with instant discount deductions.

### 🔐 2. Production Multi-Channel OTP Authentication
- **Dual Verification Modes:** Flexible choice between **Mobile Number (+ Carrier SMS OTP)** and **Email & Password (+ Real Email OTP)**.
- **Real SMS Gateway:** Automated carrier dispatch integrated with **Twilio Verify API** and **Fast2SMS**.
- **Official Blinkit Email Notifications:** High-priority, branded HTML email templates powered by **Nodemailer (Gmail SMTP)** for verification codes, password resets, welcome kits, and order confirmations.

### 💳 3. Payments & Checkout
- **Razorpay Online Gateway:** Official Razorpay popup checkout supporting **UPI, Credit/Debit Cards, and NetBanking** with secure backend signature verification.
- **Cash on Delivery (COD):** Seamless offline order placement with instant confirmation.
- **Order Lifecycle Tracking:** Real-time status tracker (*Placed* ➔ *Confirmed* ➔ *Preparing* ➔ *Out for Delivery* ➔ *Delivered*).

### ⚡ 4. Admin Control Center
- **Executive Revenue Analytics:** Live overview cards for Total Revenue, Pending Orders, Catalog Count, and Customer metrics.
- **Product Inventory Management:** Full CRUD operations on products with image URLs, category assignments, price, and MRP.
- **SweetAlert2 Protection:** Interactive SweetAlert2 confirmation dialogs on all sensitive deletion actions.
- **User Role & Security Safeguards:** Role management with built-in protections preventing accidental demotion or deletion of Super-Admin accounts.
- **Promotions & Delivery Fleet:** Create and toggle promotional coupon codes and manage delivery riders.

---

## 📁 Project Structure (Monorepo)

```text
Blinkit-Clone/
├── 📂 frontend/                  # React 19 + Vite Frontend Application
│   ├── public/                   # Static assets, favicon, logos
│   ├── src/
│   │   ├── admin/                # Admin Panel modules (Dashboard, Products, Orders, Users, Coupons, Fleet)
│   │   ├── Components/           # Storefront components (Header, Footer, Cart, Checkout, Login, Orders)
│   │   ├── context/              # Context API & Redux state management (Cart & Auth)
│   │   ├── api.js                # Centralized resilient API client (auto-detects local & network IPs)
│   │   ├── App.jsx               # Client routes & layout
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js            # Network-exposed Vite dev server config
│   ├── vercel.json               # SPA routing rewrite configuration
│   └── package.json
│
├── 📂 backend/                   # Express REST API & Database Models
│   ├── config/                   # Mailer (Gmail SMTP), SMS (Twilio Verify & Fast2SMS), MongoDB DB connector
│   ├── controllers/              # Auth, Admin, Product, Category, Order, and Payment controllers
│   ├── middleware/               # JWT Authentication & Admin RBAC verification
│   ├── models/                   # Mongoose Schemas (User, Product, Order, Otp, Category, Coupon, Rider)
│   ├── routes/                   # Modular Express routers
│   ├── .env                      # Environment configurations & credentials
│   ├── createAdmin.js            # Automated CLI administrator creation script
│   ├── server.js                 # Express server entry point
│   └── package.json
│
├── .gitignore                    # Production gitignore (node_modules, .env, dist)
└── package.json                  # Root monorepo workspace runner
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, Redux Toolkit, React Router v7, React Icons, React Toastify, SweetAlert2 |
| **Backend** | Node.js (v20+ / v24), Express.js (v5), JSON Web Tokens (JWT), Bcrypt.js, CORS |
| **Database** | MongoDB Atlas, Mongoose ODM (v8) |
| **External APIs** | Razorpay Payments, Twilio Verify API / Fast2SMS, Nodemailer (Gmail SMTP) |
| **Cloud Hosting** | **Vercel** (Frontend SPA) + **Render** (Node.js API Web Service) |

---

## ⚙️ Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Garvit-Rahoria/Blinkit-Clone.git
cd Blinkit-Clone
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` folder:
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_secret_key
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
ADMIN_NAME=Blinkit Admin
ADMIN_EMAIL=enter_your_email
ADMIN_PASSWORD=enter_your_password
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_virtual_number
TWILIO_VERIFY_SERVICE_SID=your_twilio_verify_service_sid
```

Seed the administrator account and start backend:
```bash
node createAdmin.js
npm run dev
# Backend runs on http://localhost:5000
```

### 3. Frontend Setup
In a new terminal:
```bash
cd frontend
npm install
npm run dev
# Frontend runs on http://localhost:5173
```

---

## 🌐 Production Deployment

- **Backend (Render):**
  - **Root Directory:** `backend`
  - **Build Command:** `npm install`
  - **Start Command:** `node server.js`
  - **Environment Variables:** Add keys from `backend/.env`.

- **Frontend (Vercel):**
  - **Root Directory:** `frontend`
  - **Framework Preset:** `Vite`
  - **Environment Variable:** `VITE_API_URL` = `https://your-backend.onrender.com/api`

---

## 👨‍💻 Author

**Garvit Rahoria**
- GitHub: [@Garvit-Rahoria](https://github.com/Garvit-Rahoria)
- Project: [Blinkit Clone Full-Stack](https://github.com/Garvit-Rahoria/Blinkit-Clone)

---

## 📄 License
This project is open-source and available under the [MIT License](LICENSE).
