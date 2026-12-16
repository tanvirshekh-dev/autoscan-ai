# AutoScan AI

> **Scan Your Car. Detect Damage. Estimate Repairs.**

AutoScan AI is a full-stack, modular SaaS web application for AI-powered vehicle damage screening, interactive damage localization, and localized repair cost estimation — built initially for **Bangladesh (`BDT`)** with multi-currency expansion (`USD`, `GBP`, `AED`, `SAR`).

---

## Key Features

- **Authentication & Role-Based Access (`httpOnly` JWT + `bcrypt`):** Registration, login, logout, forgot/reset password, account deletion, and `customer` / `garage_owner` / `admin` roles.
- **Vehicle Registry:** Full CRUD for vehicles (brand, model, year, variant, body type, country, optional registration number).
- **Validated Multi-Angle Photo Upload:** Drag-and-drop, file browse, and mobile camera capture across 5 angles (`Front View`, `Rear View`, `Left Side View`, `Right Side View`, `Close-up Damage View`) with magic-byte verification, `320×240` minimum resolution checks, and `SHA-256` duplicate prevention.
- **Interactive Damage Localization:** Clickable SVG bounding boxes and segmentation masks color-coded by severity (`Minor`, `Moderate`, `Severe`, `Uncertain / Needs Manual Inspection`).
- **Per-Part Visible Damage Area:** Uses `(Damage Mask Pixels / Visible Car Part Pixels) × 100` strictly per photographed part — never misleading whole-car percentages.
- **Database-Driven Repair Estimator:** Computes `Parts Cost + Labor Cost + Painting Cost + Other Charges` in `BDT` from MongoDB workshop baselines, displaying `"Price Not Available"` when real pricing data is absent.
- **PDFKit Inspection Reports & Printable Preview:** In-app printable report preview and downloadable PDF export with clear AI screening limitations and non-certification disclaimers.
- **Admin Console:** Manage users, roles, subscription plans, vehicles, failed/completed inspections, repair price catalogs, partner garages, and user-submitted actual garage quotations.

---

## System Architecture

```text
React + Vite + Tailwind + DaisyUI (client/)
        │  HTTPS + httpOnly Cookie JWT
        ▼
Node.js + Express API Gateway (server/)
  ├── MongoDB / Mongoose (Users, Vehicles, Inspections, RepairPrices, Garages, Feedback)
  ├── Cloudinary / Local Storage + Magic-Byte Validation
  ├── Repair Cost Estimation Engine (BDT-first)
  └── PDFKit Report Generator
        │  X-Internal-API-Key
        ▼
Python FastAPI AI Microservice (ai-service/)
  └── Provider-Independent Adapter (Roboflow / Hugging Face / Mock Demo)
```

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, Tailwind CSS v4, DaisyUI v5, React Router v7, Context API, Axios, Lucide Icons |
| **Backend** | Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Multer, Cloudinary SDK, PDFKit, Zod |
| **AI Service** | Python, FastAPI, Pillow, OpenCV (`opencv-python-headless`), HTTPX, Pydantic Settings |
| **Testing & CI** | Vitest, Supertest, Pytest, GitHub Actions, Postman Collection |

---

## Local Quick Start (Zero Cost)

### 1. Start the Backend (`server/`)
```bash
cd server
cp .env.example .env   # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```
> **Zero-Config Dev Mode:** When `MONGODB_URI` is left blank and `USE_IN_MEMORY_DB=true`, the server boots a local `MongoMemoryServer` automatically and seeds sample data:
> - **Customer:** `demo@autoscan.ai` / `DemoPass123!`
> - **Garage Owner:** `garage@autoscan.ai` / `GaragePass123!`
> - **Admin:** `admin@autoscan.ai` / `AdminPass123!`

### 2. Start the Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open **`http://localhost:5173`**.

### 3. Optional: Start the Python AI Microservice (`ai-service/`)
```bash
cd ai-service
cp .env.example .env
python -m venv .venv
# Windows: .\.venv\Scripts\Activate.ps1 | macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- **AI Transparency:** By default `AI_PROVIDER=mock` (and `AI_ALLOW_LOCAL_DEV_MOCK=true` on the backend) runs an explicitly labeled **Mock / Demo Mode** so the full workflow can be tested without paid API keys. To run live inference, set `AI_PROVIDER=roboflow` or `huggingface` in `ai-service/.env` using a commercially licensed model and API key.

---

## Running Tests

```bash
# Backend integration tests (Vitest + Supertest)
cd server && npm test

# Frontend unit tests & production build
cd client && npm test && npm run build

# Python AI microservice tests
cd ai-service && pytest
```

---

## Documentation

- [Architecture & Database Design](docs/architecture.md)
- [API Reference](docs/API.md)
- [Postman Collection](docs/AutoScan-AI.postman_collection.json)
- [Stage Checklist](docs/checklist.md)
