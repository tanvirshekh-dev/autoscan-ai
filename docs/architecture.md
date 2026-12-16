# AutoScan AI — Stage 1: Product Requirements & System Architecture

## 1. Product Overview

- **Name:** AutoScan AI
- **Tagline:** Scan Your Car. Detect Damage. Estimate Repairs.
- **Initial Launch Market:** Bangladesh (`BDT`)
- **Future Markets:** International (`USD`, `GBP`, `AED`, `SAR`, etc.)
- **Core Capabilities:**
  - Role-based SaaS platform (`Customer`, `Garage Owner`, `Admin`).
  - Vehicle registration & multi-angle photo capture/upload.
  - Pretrained AI vision pipeline (provider-independent adapter) for visible damage detection, bounding boxes/segmentation masks, severity classification, and visible part damage percentage.
  - Database-driven localized repair cost estimation engine (honest "Price Not Available" / preliminary estimate fallbacks when data is absent).
  - Downloadable PDF inspection reports with clear limitations & non-certification disclaimers.

## 2. Three-Tier Modular System Architecture

```text
+---------------------------------------------------------------+
|  React Frontend (client/) — Vite + Tailwind CSS + DaisyUI     |
|  - Public pages, Auth, Dashboard, Vehicle CRUD, Uploader      |
|  - Interactive Canvas Overlay (Boxes/Masks), Report & Charts  |
+------------------------------+--------------------------------+
                               | HTTPS + httpOnly Cookie JWT
                               v
+---------------------------------------------------------------+
|  Node.js + Express Backend (server/)                          |
|  - Auth (JWT + bcrypt + httpOnly cookies) & RBAC              |
|  - Input/Image Validation, Rate Limiting, CORS                |
|  - Vehicle, Inspection, RepairPrice, Garage, Feedback APIs    |
|  - Repair Cost Estimation Engine & PDFKit Report Generator    |
+-------+----------------------+-----------------------+--------+
        |                      |                       |
        v                      v                       v
+---------------+    +------------------+    +------------------+
| MongoDB Atlas |    | Cloudinary       |    | Python FastAPI   |
| (Free M0)     |    | (Free Tier)      |    | AI Service       |
|               |    |                  |    | (ai-service/)    |
+---------------+    +------------------+    +---------+--------+
                                                       |
                                                       v
                                             +------------------+
                                             | AI Provider      |
                                             | Adapter Layer    |
                                             | (Roboflow / HF / |
                                             |  ONNX / Mock)    |
                                             +------------------+
```

### Security Boundaries
1. **No secrets in `client/`:** All AI provider keys, Cloudinary secrets, and database URIs live strictly in `server/` and `ai-service/`.
2. **Internal Service Auth:** `ai-service` verifies `X-Internal-API-Key` so it cannot be abused directly by unauthenticated callers.
3. **Safe Image Handling:** Magic-byte + MIME + resolution + duplicate-hash validation before storage and inference.

## 3. MongoDB Collections & Indexing Strategy

| Collection | Purpose | Key Indexes |
| --- | --- | --- |
| `users` | Accounts, roles, currency, subscription tier | `email` (unique), `role`, `country` |
| `vehicles` | Registered user cars | `userId`, `{ userId, createdAt }` |
| `inspections` | Uploaded images, AI detections, severity, cost breakdown, PDF URL | `userId`, `vehicleId`, `status`, `{ userId, createdAt }` |
| `repairprices` | Localized parts + labor + paint rates by country/city/brand/model/part | `{ country, city, vehicleBrand, vehicleModel, part, repairType }` |
| `garages` | Verified partner garages (Phase 3 ready) | `{ country, city }`, `ownerId`, `verificationStatus` |
| `feedback` | Actual repair costs & user ratings to calibrate pricing | `inspectionId`, `userId` |

## 4. Zero-Budget Free-Tier Stack

- **Frontend Hosting:** Vercel (Hobby free tier)
- **Backend & AI Hosting:** Render Free Web Service (or Railway / Fly free allowances for development)
- **Database:** MongoDB Atlas M0 Sandbox (512 MB free) or local MongoDB Community Server
- **Image Storage:** Cloudinary Free Tier (25 credits/month)
- **Email / Password Reset:** Ethereal Email (dev) or Brevo/Resend free tier
- **AI Inference:** Commercially-licensed pretrained models on Roboflow / Hugging Face (audited in Stage 9 before integration; labeled clearly as `mock` until connected)
