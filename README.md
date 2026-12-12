# LocalVision

LocalVision is a map-first, hyperlocal situation-awareness platform. It combines community reports, evidence, freshness, confirmations, disputes, official source advisories, incident clustering, and a transparent confidence score so people can understand what may be happening nearby before they travel.

## Quick Start (Demo Mode)

LocalVision runs out-of-the-box in **Demo Mode** without requiring a local PostgreSQL database or external API keys.

```bash
npm install
npm run install:all
npm run build
npm run dev
```

The web application runs at `http://localhost:5173`. To start the backend API and realtime WebSocket server in parallel:
```bash
npm run dev:server
```

Demo mode is selected automatically whenever PostgreSQL is not configured; all map markers, filters, search, scenario steps, and community verification run in-memory and are marked `DEMO DATA`.

---

## Production Setup (PostgreSQL Database)

To run with a persistent PostgreSQL database:

1. **Create PostgreSQL database**
   ```sql
   CREATE DATABASE nazarlocal;
   ```
2. **Set DATABASE_URL** in `.env` (copy from `.env.example`):
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/nazarlocal?schema=public"
   JWT_SECRET="your-secure-jwt-secret-key"
   PORT=3001
   CLIENT_URL="http://localhost:5173"
   DEMO_MODE=false
   ```
3. **Run Prisma generate**
   ```bash
   npm run db:generate
   ```
4. **Validate schema & Run migration**
   ```bash
   npm run db:validate
   npm run db:migrate
   ```
5. **Seed database**
   ```bash
   npm run db:seed
   ```
6. **Start backend**
   ```bash
   npm run dev:server
   ```

### Database Scripts Available

- `npm run db:generate` – Generates Prisma Client artifacts
- `npm run db:validate` – Validates Prisma schema integrity
- `npm run db:migrate` – Applies database migrations
- `npm run db:seed` – Seeds demo data, official sources, and test users

---

## Free Web Deployment (Render)

The root `render.yaml` configures one Node web service that serves the built frontend, API, and WebSocket endpoint, plus a free PostgreSQL database.

1. In the Render dashboard, choose **New > Blueprint** and connect this repository.
2. Select the `master` branch and approve the two free resources.
3. Render builds the client and Prisma Client, applies database migrations on startup, and generates a `JWT_SECRET`.
4. Open the deployed service URL. The `/api/health` endpoint should return a healthy status.

Free Render services sleep after 15 minutes without traffic, and free PostgreSQL databases expire after 30 days. This is suitable for trying the app, not for durable production data; back up or upgrade the database before its expiration.

The GitHub Pages site is a static demo: reports are local to the browser session, while login, account registration, and server-backed real-time updates require the backend.

---

## Platform Pillars & Architecture

### 1. Report Evidence & Community Verification
- Users can attach photos or short videos to corroborate reports.
- Transparent confidence calculation breakdown shows exact numbers of confirmations, disputes, evidence files, and report age.
- Self-confirmation prevention: A user cannot vote on their own report, cannot vote multiple times, and can switch their response if conditions evolve.
- Resolution confirmations: "SITUATION RESOLVED" signals require multi-user community corroborate before transitioning status to `RESOLVED`.

### 2. Incident Lifecycle
Reports progress through 5 visible lifecycle stages:
`NEW` → `DEVELOPING` → `COMMUNITY_CONFIRMED` → `RESOLVED` → `EXPIRED`

### 3. Freshness Engine
Centralized category lifetimes (traffic: 1h, crowd: 2h, accident: 3h, fire: 2h, flood: 6h, road block: 8h, festival: 4h, infrastructure: 12h, weather: 6h). Every item displays:
- Reported: X minutes ago
- Last updated: X minutes ago
- Freshness badge: 🟢 Fresh, 🟡 Aging, 🟠 Stale, ⚪ Expired

### 4. Source Transparency & Official Alerts
Distinct visual badges identify sources:
- `✓ Official Source` (verified public authorities like Traffic Police or Municipal Corporation)
- `👥 Community Report` (nearby residents and eyewitnesses)
- `🤖 AI Summary` (synthesized situational summaries)
- `🎪 Event Organizer` (festival and fair organizers)

### 5. Area Activity & "What Happened Here?"
- Neutral area activity calculation: `Low`, `Moderate`, `High`, `Very High` (no alarmist terminology).
- Interactive "WHAT HAPPENED HERE?" chronological timeline displays developing situational sequence from first sighting to resolution.
- Route corridor alerts analyze reports within 900m of a chosen route (FROM → TO).

### 6. Central Market Scenario Walkthrough
Interactive timeline player steps through the realistic developing situation:
18:00 (Festival begins) → 18:10 (Crowd increases) → 18:15 (Traffic report) → 18:20 (Accident report) → 18:23 (Road partially blocked) → 18:25 (Multiple confirmations) → 18:35 (Heavy traffic & official diversion) → 18:50 (Road reopened & resolved).

---

## Safety & Trust Statement

> **Important**: LocalVision helps people understand local situations. It does not replace emergency services, official authorities, navigation systems, or professional advice.