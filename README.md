# ExpenseGuard — Expense Management + Risk Evaluation
**MERN Stack | BS FinTech Web Programming Assignment — Part A**

---

## 🎯 Assignment Details
- **Domain:** Expense Management (digit₁ = 0)
- **Core Logic:** Risk Evaluation (digit₂ = 2)
- **Data Complexity:** Basic — 1 primary collection (digit 0+2 % 3 = 2... assigned: Basic)

---

## 🏗️ Project Structure

```
expense-risk-app/
├── backend/
│   ├── src/
│   │   ├── server.js           ← Express entry point
│   │   ├── models/
│   │   │   ├── User.js         ← User schema (auth)
│   │   │   └── Expense.js      ← Main collection + risk logic
│   │   ├── routes/
│   │   │   ├── auth.js         ← /api/auth/*
│   │   │   ├── expenses.js     ← /api/expenses/*
│   │   │   └── analytics.js    ← /api/analytics/*
│   │   └── middleware/
│   │       ├── auth.js         ← JWT protection (Middleware 1)
│   │       └── validate.js     ← Input validation (Middleware 2)
│   └── package.json
└── frontend/
    ├── src/
    │   ├── App.js              ← Router
    │   ├── context/AuthContext.js
    │   ├── utils/api.js
    │   ├── components/
    │   │   ├── Navbar.js
    │   │   ├── ProtectedRoute.js
    │   │   └── RiskBadge.js
    │   └── pages/
    │       ├── Login.js        ← Page 1
    │       ├── Signup.js       ← Page 2
    │       ├── Dashboard.js    ← Page 3
    │       ├── Expenses.js     ← Page 4
    │       └── Analytics.js    ← Page 5
    └── package.json
```

---

## ⚙️ Local Setup

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)

### Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm install
npm run dev        # runs on http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm start          # runs on http://localhost:3000
```

---

## 📡 API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | /api/auth/signup | ❌ | Register new user |
| POST | /api/auth/login | ❌ | Login, get JWT |
| GET | /api/auth/me | ✅ | Get current user |
| POST | /api/expenses | ✅ | Add expense (auto risk evaluation) |
| GET | /api/expenses | ✅ | List with filter (category, riskLevel, dates) |
| GET | /api/expenses/:id | ✅ | Single expense |
| DELETE | /api/expenses/:id | ✅ | Delete expense |
| GET | /api/analytics/summary | ✅ | Monthly aggregation by category + risk |
| GET | /api/analytics/high-risk | ✅ | Top high-risk expenses (last 30 days) |

---

## 🧠 Core FinTech Logic — Risk Evaluation

When a user adds an expense, the system computes a **Risk Score (0–100)** composed of three components:

### Formula
```
Risk Score = AmountScore (0–40) + CategoryScore (0–40) + FrequencyScore (0–20)
```

### Component Breakdown

| Component | Max | How Calculated |
|-----------|-----|----------------|
| **Amount Score** | 40 | `(expense_amount / monthly_budget) × 40` |
| **Category Score** | 40 | Each category has a predefined risk weight (travel=40, healthcare=5, etc.) |
| **Frequency Score** | 20 | `min((count_same_category_this_month / 5) × 20, 20)` |

### Risk Levels
| Score | Level |
|-------|-------|
| 0–34 | 🟢 Low |
| 35–69 | 🟡 Medium |
| 70–100 | 🔴 High |

### Category Risk Weights
```
food=10, transport=15, entertainment=30, shopping=35,
healthcare=5, education=10, utilities=10, rent=20,
travel=40, other=20
```

---

## 🗄️ Database Schema

### Collection: `users`
```js
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  monthlyBudget: Number,
  createdAt, updatedAt
}
```

### Collection: `expenses` (primary — Basic complexity)
```js
{
  _id: ObjectId,
  userId: ObjectId (ref → users),
  title: String,
  amount: Number,
  category: String (enum),
  date: Date,
  note: String,
  monthlyBudget: Number,
  // Risk fields (computed on create)
  riskScore: Number (0-100),
  riskLevel: String (low/medium/high),
  riskBreakdown: {
    amountScore: Number,
    categoryScore: Number,
    frequencyScore: Number
  },
  createdAt, updatedAt
}
```

### Meaningful Queries
1. **Filter query** — `/api/expenses?category=travel&riskLevel=high` (index: userId+category+date)
2. **Aggregation pipeline** — `/api/analytics/summary` — groups by category, computes `$sum`, `$avg`, `$max` of amount and risk scores per month

---

## 🔒 Security Implemented
1. **JWT Authentication** — all expense/analytics routes require Bearer token
2. **Password hashing** — bcryptjs with 12 salt rounds
3. **Input validation** — express-validator on all POST bodies
4. **Protected routes** — frontend ProtectedRoute component + backend `protect` middleware
5. **User isolation** — all queries scoped to `req.user._id`

---

## 🚀 Deployment Guide

### 1. MongoDB Atlas
- Create free cluster at mongodb.com/atlas
- Add database user, whitelist 0.0.0.0/0
- Copy connection string → use as `MONGO_URI`

### 2. Backend → Render.com
- Push `backend/` to GitHub
- New Web Service → connect repo
- Build: `npm install` | Start: `npm start`
- Set env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`

### 3. Frontend → Vercel
- Push `frontend/` to GitHub
- Import on vercel.com
- Set env var: `REACT_APP_API_URL=https://your-render-url.onrender.com/api`
- Deploy

---

## ✅ Assignment Checklist

| Requirement | ✅ |
|------------|---|
| Login + Signup pages | ✅ |
| Protected routes (frontend + backend) | ✅ |
| JWT session persistence | ✅ |
| Database schema with correct types | ✅ |
| Core FinTech Logic (Risk Evaluation) | ✅ |
| REST API with 3+ routes | ✅ (9 routes) |
| Middleware 1: Auth check | ✅ (auth.js) |
| Middleware 2: Validation/Logging | ✅ (validate.js + morgan) |
| 3+ React pages with Router | ✅ (5 pages) |
| Dynamic data from backend | ✅ |
| 2 meaningful queries | ✅ (filter + aggregation) |
| 2 interactive features | ✅ (filter, month selector) |
| Responsive design | ✅ |
| Input validation (security) | ✅ |

---

*Prepared for: Web Programming — BS FinTech Semester 6 | FAST NUCES*
