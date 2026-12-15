# Florida 24 News Network LLC

This repository is cleanly separated into two standalone applications:

- **`frontend/`** — Next.js 14 App Router UI (tracked in Git & deploys directly to Vercel)
- **`backend/`** — Standalone Node.js + Express API Server with MySQL, Backblaze B2, Hostinger SMTP, and automated cron jobs *(excluded from Git via `.gitignore` and delivered separately)*

---

## Running Locally

### 1. Start the Backend API Server (`http://localhost:5000`)
```bash
cd backend
cp .env.example .env   # Fill in MySQL, Backblaze B2, and SMTP credentials
npm install
npm run dev
```
Verify health check: `http://localhost:5000/api/health`

### 2. Start the Frontend Next.js App (`http://localhost:3000`)
```bash
cd frontend
cp .env.example .env.local   # Set NEXT_PUBLIC_API_URL=http://localhost:5000
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Deploying Frontend to Vercel
1. Set **Root Directory** in Vercel Project Settings to **`frontend`**.
2. Add Environment Variable:
   - `NEXT_PUBLIC_API_URL` = your hosted backend URL (e.g. `https://api.florida24news.com`)
   - `NEXT_PUBLIC_SITE_URL` = your frontend URL (e.g. `https://florida24.vercel.app`)
3. Deploy — all `/api/*` requests are automatically proxied via `frontend/next.config.mjs` rewrites.
