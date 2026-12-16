# AutoScan AI — Development Checklist

## Stage Progress Tracker

- [x] **Stage 1:** Product Requirements & System Architecture (`docs/architecture.md`)
- [x] **Stage 2:** Complete Project Folder Structure, `.gitignore`, `.env.example`, Git init
- [ ] **Stage 3:** Frontend Setup & Landing Page (`client/`)
- [ ] **Stage 4:** Authentication & User Dashboard
- [ ] **Stage 5:** Backend API & MongoDB Integration (`server/`)
- [ ] **Stage 6:** Vehicle Management (CRUD + UI)
- [ ] **Stage 7:** Image Upload, Validation & Cloudinary Storage
- [ ] **Stage 8:** Python FastAPI AI Microservice (`ai-service/`)
- [ ] **Stage 9:** Pretrained AI Model Evaluation (Licensing, Classes, Adapter)
- [ ] **Stage 10:** Damage Detection & Interactive Localization Overlay
- [ ] **Stage 11:** Damage Severity & Visible Area Percentage Calculation
- [ ] **Stage 12:** Database-Driven Repair Cost Estimation Engine (BDT)
- [ ] **Stage 13:** Inspection Report Page & PDF Download
- [ ] **Stage 14:** Admin Dashboard (Users, Prices, Garages, AI Usage)
- [ ] **Stage 15:** Automated Testing (Vitest, Supertest, Pytest) & Security Audit
- [ ] **Stage 16:** Deployment (Vercel, Render, MongoDB Atlas, Cloudinary)
- [ ] **Stage 17:** Commercial SaaS Preparation (Plans, Multi-currency hooks)

---

## Week 1 Detailed Action Plan

### Day 1 — Environment & Repository Setup (Stage 1 & 2)
- [x] Verify Node.js (`v24.14.0`), npm (`11.9.0`), and Git (`2.53.0`).
- [ ] Install Python 3.11 or 3.12 (needed for Stage 8 `ai-service`).
- [ ] Create free accounts on GitHub, MongoDB Atlas (M0), and Cloudinary.
- [ ] Push initial Stage 1–2 repository scaffold to GitHub (`main` + `dev` branch).

### Day 2 — Frontend Foundation (Stage 3)
- [ ] Initialize React + Vite project inside `client/`.
- [ ] Configure Tailwind CSS + DaisyUI with AutoScan AI color palette (Dark Navy, Electric Blue, White).
- [ ] Set up React Router and reusable layout (`Navbar`, `Footer`, `DashboardLayout`).
- [ ] Build public pages: Home, About, How It Works, Features, Pricing.

### Day 3 — Backend Foundation & Database Connection (Stage 5)
- [ ] Initialize Node.js + Express project inside `server/`.
- [ ] Configure security middleware (`helmet`, `cors`, `cookie-parser`, `express-rate-limit`).
- [ ] Connect Mongoose to MongoDB Atlas (or local MongoDB) and verify `/api/health`.

### Day 4–5 — Authentication & Protected Routes (Stage 4 & 5)
- [ ] Implement `User` Mongoose schema with `bcrypt` hashing and roles (`customer`, `garage_owner`, `admin`).
- [ ] Build `POST /api/auth/register`, `login`, `logout`, `forgot-password`, `reset-password`, and `GET/PATCH /api/users/me`.
- [ ] Wire Frontend `AuthContext`, Login/Register pages, and protected Dashboard shell.
- [ ] Verify auth end-to-end with Postman/curl and browser tests before moving to Stage 6.
