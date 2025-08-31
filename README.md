# Edu Platform (Udemy-like) — Full Backend + Minimal Frontend

**Backend**: Node.js + Express + TypeScript + Prisma (SQLite), JWT, Multer uploads, Swagger docs.  
**Frontend (minimal)**: React + Vite + TS — just to test login, catalog, cart & mock checkout.

## Quick Start

> Prerequisites: Node 18+ and npm.

### 1) Server
```bash
cd server
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate     # creates SQLite DB
npm run seed               # sample users/courses
npm run dev                # http://localhost:4000
```

**Default users** (password for all: `password123`)
- Student — `student@example.com`
- Instructor — `instructor@example.com`
- Admin — `admin@example.com`

### 2) Client (optional test UI)
```bash
cd client
npm install
npm run dev  # http://localhost:5173
```

## Notes
- Uploads saved to `server/uploads` (local). For production, switch to S3/GCS.
- Payments are **mocked** by default. For Stripe, set `PAYMENTS_PROVIDER=stripe` and `STRIPE_SECRET=...` in `.env` (basic integration points included).
- DB is **SQLite** for easy local use. You can migrate to Postgres by editing `schema.prisma` (datasource) and `DATABASE_URL` in `.env`.
