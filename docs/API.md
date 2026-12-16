# AutoScan AI — API Reference

Base URL (local): `http://localhost:5000/api` (proxied via `/api` from Vite on `http://localhost:5173`)

## Health
- `GET /api/health` — Returns service health JSON.

## Authentication (`/api/auth`)
- `POST /api/auth/register` — `{ name, email, password, role?, country?, city?, preferredCurrency? }` -> sets `httpOnly` JWT cookie.
- `POST /api/auth/login` — `{ email, password }` -> sets `httpOnly` JWT cookie.
- `POST /api/auth/logout` — Clears session cookie.
- `POST /api/auth/forgot-password` — `{ email }` -> issues password reset token (`devResetToken` returned in local non-production mode).
- `POST /api/auth/reset-password` — `{ token, newPassword }`.

## Users (`/api/users`) — Auth Required
- `GET /api/users/me` — Current authenticated user profile.
- `PATCH /api/users/me` — Update `{ name, country, city, preferredCurrency }`.
- `DELETE /api/users/me` — Permanently delete user account, vehicles, inspections, and feedback.

## Vehicles (`/api/vehicles`) — Auth Required
- `POST /api/vehicles` — Register a new vehicle.
- `GET /api/vehicles` — List vehicles owned by current user.
- `GET /api/vehicles/:id` — Get single vehicle.
- `PATCH /api/vehicles/:id` — Update vehicle fields.
- `DELETE /api/vehicles/:id` — Delete vehicle.

## Inspections (`/api/inspections`) — Auth Required
- `POST /api/inspections` — Create draft inspection `{ vehicleId, city?, country?, currency? }`.
- `GET /api/inspections` — List user's inspections.
- `GET /api/inspections/:id` — Get detailed inspection results (Admin can view any).
- `POST /api/inspections/:id/images` — `multipart/form-data` (`images[]`, `angles` JSON array). Validates magic bytes (`JPG/PNG/WebP`), resolution (`>= 320x240`), and `SHA-256` duplicates.
- `POST /api/inspections/:id/analyze` — Runs AI damage pipeline + DB repair estimator.
- `GET /api/inspections/:id/report` — Streams PDFKit inspection report (`application/pdf`).

## Repair Prices, Garages & Feedback
- `GET /api/repair-prices` — Query filters: `country`, `city`, `brand`, `model`, `part`.
- `GET /api/garages` — List verified partner garages (`country`, `city`).
- `POST /api/feedback` — Auth required. Submit actual garage quotation & rating.

## Admin (`/api/admin`) — Admin Role Required
- `GET /api/admin/overview` — Platform metrics & AI usage/failure counts.
- `GET /api/admin/users` / `PATCH /api/admin/users/:id`
- `GET /api/admin/vehicles`
- `GET /api/admin/inspections`
- `POST /api/admin/repair-prices` / `PATCH /api/admin/repair-prices/:id` / `DELETE /api/admin/repair-prices/:id`
- `GET /api/admin/garages` / `PATCH /api/admin/garages/:id`
- `GET /api/admin/feedback`

## Python FastAPI AI Microservice (`http://localhost:8000`)
- `GET /health`
- `GET /model-info`
- `POST /predict` — Requires `X-Internal-API-Key` header.
