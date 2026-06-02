# 🔗 Link Shortener & Analytics Platform

A full-stack URL shortening platform with authentication, custom short links, analytics dashboard, QR code generation, and click tracking.

Built using a modern MERN-style architecture with a **Next.js frontend** and **Node.js + Express backend**.

---

# 🚀 Features

## 🔐 Authentication System
- User Registration & Login
- JWT Authentication
- Refresh Token Support
- Secure Password Hashing using bcrypt
- Protected Routes
- Logout & Change Password
- User Profile Management

## 🔗 Link Management
- Create Short URLs
- Custom Short Codes
- Edit & Delete Links
- Bulk Delete Links
- Tag-based Organization
- Link Filtering & Pagination

## 📊 Analytics Dashboard
- Total Click Analytics
- Device-based Analytics
- Browser/User Agent Tracking
- Geo-location Tracking
- Recent Click History
- Top Performing Links
- Interactive Charts & Graphs

## 📱 Modern Frontend Experience
- Responsive UI
- Mobile Sidebar Navigation
- Dashboard Layout
- Toast Notifications
- QR Code Generation
- Framer Motion Animations

## 🛡️ Security & Backend Protection
- Helmet Security Middleware
- CORS Configuration
- API Rate Limiting
- Request Validation using Joi
- Centralized Error Handling

---

# 🧠 Tech Stack

## Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS v4
- Framer Motion
- Axios
- Recharts
- React Hot Toast
- QRCode React
- Lucide React Icons

## Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Joi Validation
- GeoIP Lite
- NanoID
- Express Rate Limit

---

# 🏗️ Project Architecture

## Frontend Structure

```bash
client/src/
│
├── app/                # App Router pages
├── components/
│   ├── analytics/      # Analytics UI
│   ├── auth/           # Login/Register forms
│   ├── dashboard/      # Dashboard widgets
│   ├── layout/         # Sidebar/Topbar layouts
│   ├── links/          # Link management UI
│   └── ui/             # Reusable UI components
│
├── context/            # Auth Context
├── lib/                # API utilities & helpers
└── types/              # TypeScript types
```

---

## Backend Structure

```bash
server/src/
│
├── config/             # Environment & DB config
├── controllers/        # Route controllers
├── middlewares/        # Auth, validation, rate limit
├── models/             # MongoDB models
├── routes/             # API routes
├── services/           # Business logic
├── utils/              # Helpers & utilities
└── validators/         # Joi validators
```

---

# 📦 Database Models

## User Model
- Name
- Email
- Password
- Refresh Token

## Link Model
- Original URL
- Short Code
- Tags
- Expiry
- Click Count
- User Reference

## Click Model
- IP Address
- Country
- Device Info
- Browser Info
- Timestamp

---

# 📡 API Modules

## Auth Routes
- Register
- Login
- Logout
- Refresh Token
- Change Password
- Get Current User

## Link Routes
- Create Link
- Update Link
- Delete Link
- Get All Links
- Get Link By ID
- Bulk Delete

## Analytics Routes
- Dashboard Stats
- Link Analytics
- Overview Analytics

## Redirect Routes
- Short URL Redirect
- Click Tracking

---

# 📈 Analytics Included

- Device Breakdown
- Country Tracking
- Browser Tracking
- Click Trends
- Top Links
- Recent Activity

---

# ⚙️ Environment Variables

## Backend `.env`

```env
PORT=
MONGODB_URI=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
CLIENT_URL=
```

## Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=
```

---

# 🧪 API Testing

This project includes **Bruno API Collections** for:
- Authentication APIs
- Link APIs
- Analytics APIs

Located inside:

```bash
/bruno
```

---

# ▶️ Run Locally

## 1. Clone Repository

```bash
git clone <repo-url>
cd link-shortner
```

## 2. Backend Setup

```bash
cd server
npm install
npm run dev
```

## 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

---

# 🌟 Key Highlights

- Full-stack Production-style Architecture
- Clean Folder Structure
- Scalable Backend Services
- Secure Authentication System
- Real-time Analytics Dashboard
- Responsive Modern UI
- REST API Architecture

---

# 🧹 Recommended Before Uploading to GitHub

Remove these folders/files before pushing:

```bash
client/.next
server/.env
client/.env.local
.DS_Store
node_modules
```

Add/update `.gitignore` properly.

---

# 👨‍💻 Suitable For

- Portfolio Project
- Resume Showcase
- Full Stack Developer Practice
- MERN Stack Demonstration
- Backend API Demonstration
- Authentication & Analytics Systems

