# Hemora — Blood Donation Platform (Client)

> **Every drop finds its way.**

Hemora is a full-stack, community-powered blood donation platform for Bangladesh. This repository is the **Next.js 16 App Router client**: it handles authentication (Better Auth + MongoDB), role dashboards, donation request workflows, donor search, the Care Fund (Stripe + sandbox checkout), the AI blood-donation assistant and all public pages. It talks to the **Express 5 + MongoDB API** in [`../server`](../server).

| | |
| --- | --- |
| **Project** | Hemora — Blood Donation Application |
| **Live URL** | `https://hemora-client.vercel.app` *(placeholder — replace with your deployed Vercel URL)* |
| **API URL** | `https://hemora-api.onrender.com` *(placeholder — replace with your deployed Render URL)* |
| **Client repo** | `client/` (this folder) |
| **Server repo** | `server/` (see [`../server/README.md`](../server/README.md)) |

---

## Purpose

Finding blood in an emergency in Bangladesh often depends on scattered Facebook posts and phone chains. Hemora brings that into one trusted network:

- **Patients and families** post verified donation requests with hospital, location, date and blood group.
- **Donors** search for matching requests or list themselves in the donor directory by blood group, district and upazila.
- **Volunteers** keep request statuses accurate across the whole platform.
- **Admins** manage every user (block/unblock, promote roles), every request, the contact inbox and platform analytics.
- **Everyone** can support the **Hemora Care Fund**, which is tracked in a transparent ledger of paid contributions.

---

## Key Features

### Public
- **Editorial landing page** — hero with `Join as donor` / `Search Donors` calls to action, blood-group ticker, 3-step flow, latest pending requests, Care Fund spotlight, contact form and footer with modern X logo.
- **Open donation requests** (`/donation-requests`) — only `pending` requests, limited public fields, skeleton loading, empty state and pagination. Full details are private.
- **Donor search** (`/search`) — empty until the visitor searches (privacy by design); filter by blood group + district + optional upazila (64 districts / 497 upazilas from a bundled Bangladesh geocode dataset); results show matching active donors with one-tap email; export results to **PDF** with `jsPDF`.
- **Contact form** — saves messages for the admin inbox.
- **AI chatbot** — floating blood-donation assistant on all public pages. Uses Gemini (or OpenAI) when a key is set, otherwise a built-in medically-reviewed knowledge base; every answer carries a medical disclaimer.
- **Custom 404, error boundaries and in-component skeleton/loading states** plus a responsive layout across mobile, tablet and desktop. Shared route-level `loading.js` boundaries are intentionally avoided so server-side `requireUser` / `requireRole` guards always answer with real HTTP redirects instead of streamed soft redirects.

### Authentication & Access Control
- **Better Auth** email + password with the MongoDB adapter (`users`, `sessions`, `accounts`, `verifications`).
- **Registration**: name, email, password + confirm, blood group, district → upazila cascading selects, avatar upload. Avatars are compressed in the browser, uploaded server-side to **imgBB** when `IMGBB_API_KEY` is set, or kept as a small compressed data URL otherwise.
- **No email verification, no forgot-password, no social login** — exactly the required flow.
- **Blocked users** cannot sign in (session-create hook + dedicated error message) and are rejected with `403` by the Express API.
- **JWT bridge**: the client signs a 1-day HS256 token (`/api/backend-token`) with the shared `JWT_SECRET`; Express re-reads the user from MongoDB on every request, so role changes and blocks take effect immediately.
- **Route protection**: `src/proxy.js` guards `/dashboard/*`, `/funding`, `/payment/*` and `/donation-requests/[id]`; server layouts double-check with `requireUser` / `requireRole`.

### Donor dashboard
- Overview with status counts (`pending`, `inprogress`, `done`, `canceled`) and the **3 most recent own requests**, plus a donor card and quick actions.
- **Profile** — read-only by default; `Edit profile` → editable name, avatar, blood group, district/upazila → `Save changes` → back to read-only. **Email is always locked.**
- **My donation requests** — status tabs with counts, desktop table + mobile cards, status filter, pagination, view / edit / delete (confirmation dialog), and `Mark as done` for in-progress requests.
- **Create / edit request** — recipient, cascading district/upazila, hospital, full address, blood group pills, date (not in the past) + time, message, read-only requester identity; shared form for create and edit.
- **Request details** (`/donation-requests/[id]`, private) — full details, progress timeline, donor info, urgent-need helplines.
  - **Donate modal** — shows the signed-in donor's name and email read-only; confirms availability; `PATCH /:id/donate` moves `pending → inprogress`. Owners cannot donate to their own request.
  - Owners can mark `inprogress → done` or `canceled`, edit or delete.
  - Admins and volunteers get staff status controls on the same page.

### Volunteer dashboard
- Sidebar-only shell (no public top navbar inside the dashboard).
- **All blood donation requests** — search, status tabs, pagination, three-dot actions to view details and update status (status-only; editing/deleting remains admin-only).
- **Create request** shortcut and staff analytics overview (Recharts: daily / weekly / monthly area chart + status donut + latest requests).

### Admin dashboard
- **Overview** — registered donors, users, request totals, Care Fund raised, status breakdown, activity charts and latest requests.
- **All users** — search by name/email, active/blocked tabs, pagination; **three-dot menu** to Block / Unblock, Make volunteer, Make admin (self actions disabled, admin role immutable, invalid promotions hidden); every action confirmed in a dialog.
- **All requests** — full management: update status, edit details, delete with confirmation.
- **Contact messages** — paginated inbox with reply-by-email and delete confirmation.
- **Messages / users / requests** counts stay in sync after mutations.

### Care Fund (funding)
- Private **Fundraising page** (`/funding`) with total raised, contribution count, season goal progress bar, `Give Fund` amount chips + custom amount (10–100 000 BDT) and a paginated **ledger of paid contributions**.
- Checkout uses **Stripe Checkout** when `STRIPE_SECRET_KEY` is configured on the server; otherwise a clearly-labelled **sandbox checkout** (`/payment/sandbox?fund_id=…`) confirms the payment instantly so the whole flow can be demonstrated without keys.
- Stripe return handling: `/funding?status=success&session_id=…` verifies via `POST /api/funds/confirm`; `?status=cancelled` shows a friendly notice.

---

## Tech Stack & npm Packages

| Area | Packages |
| --- | --- |
| Framework | `next@16` (App Router, Turbopack, Proxy/middleware), `react@19`, `react-dom@19` |
| Styling | `tailwindcss@4`, `@tailwindcss/postcss`, `tw-animate-css`, `clsx`, `tailwind-merge`, `class-variance-authority` |
| UI primitives | `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-label`, `@radix-ui/react-slot` |
| Icons & motion | `lucide-react`, `react-icons`, `framer-motion` |
| Auth | `better-auth` + `@better-auth/mongo-adapter`, `jsonwebtoken`, `mongodb` |
| Charts | `recharts` |
| Notifications | `sonner` |
| PDF export | `jspdf` |
| Fonts | `next/font` — `Fraunces` (display) + `Plus Jakarta Sans` (body) |

The Express API in [`../server`](../server) uses `express@5`, `mongodb`, `jsonwebtoken`, `cors`, `dotenv`, `stripe`, `nodemon`.

---

## Project Structure

```
client/
├── scripts/
│   ├── seed.mjs                     # Idempotent demo seed (accounts, requests, funds, messages)
│   └── make-admin.mjs               # Promote an existing account to admin
├── src/
│   ├── app/
│   │   ├── (auth)/login, register   # Editorial auth pages
│   │   ├── (dashboard)/dashboard/   # Sidebar shell: overview, profile, my requests,
│   │   │                            #   create/edit request, all-users, all-requests,
│   │   │                            #   messages
│   │   ├── (public)/                # Home, /donation-requests, /donation-requests/[id],
│   │   │                            #   /search, /funding, /payment/sandbox
│   │   ├── api/
│   │   │   ├── auth/[...all]/       # Better Auth handler
│   │   │   ├── backend-token/       # Mints the Express JWT from the Better Auth session
│   │   │   ├── upload/              # imgBB upload (data-URL fallback)
│   │   │   └── chat/                # AI chatbot (Gemini/OpenAI/local fallback)
│   │   ├── layout.js                # Fonts, metadata, Open Graph, Sonner toaster, token bridge
│   │   ├── not-found.js / error.js / global-error.js
│   │   ├── robots.js / sitemap.js / manifest.js / icon.svg
│   │   └── globals.css              # Warm-ivory + wine design system, utilities, animations
│   ├── components/
│   │   ├── auth/                    # LoginForm, RegisterForm
│   │   ├── dashboard/               # DashboardShell, Overview, Profile, MyRequests,
│   │   │                            #   AllUsers, AllRequests, Messages, PageHeader
│   │   ├── funding/                 # FundingClient, SandboxPaymentClient
│   │   ├── public/                  # SiteHeader, SiteFooter, ChatbotWidget, RequestCard,
│   │   │                            #   FeaturedRequests, ContactSection, PublicRequestsClient,
│   │   │                            #   DonorSearchClient
│   │   ├── requests/                # RequestForm, RequestDetailsClient, DonateModal
│   │   ├── providers/               # AuthTokenBridge (warms JWT cache after sign-in)
│   │   └── ui/                      # Button, Avatar, Badge, Dialog, DropdownMenu, Pagination,
│   │                                #   Skeleton, ConfirmDialog, Logo (DropMark)
│   ├── data/bd-geo.json             # 64 districts / 497 upazilas
│   ├── lib/                         # api client, auth, auth-token, client-api, server-auth,
│   │                                #   constants, geo, image, utils, validation
│   └── proxy.js                     # Auth cookie route guard for private routes
├── public/                          # (app icon is served from src/app/icon.svg)
├── next.config.mjs
└── package.json
```

---

## Getting Started (local)

### 1. Prerequisites
- Node.js **20.19+** (tested on Node 24)
- MongoDB (local or Atlas) and a Stripe account only if you want live card payments

### 2. Environment variables

Copy `.env.example` → `.env.local` and fill in values:

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | yes | Public origin of the client (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | yes | Better Auth base URL (same origin in local dev) |
| `BETTER_AUTH_URL` | yes | Server-side Better Auth base URL |
| `BETTER_AUTH_TRUSTED_ORIGINS` | recommended | Comma-separated origins allowed by Better Auth |
| `NEXT_PUBLIC_API_URL` | yes | Express API base URL (`http://localhost:5000` locally) |
| `BETTER_AUTH_SECRET` | yes | Long random secret for Better Auth |
| `BETTER_AUTH_MONGODB_URI` | yes | MongoDB connection string (shared with the API) |
| `BETTER_AUTH_DB_NAME` | yes | Database name (must match server `DB_NAME`, default `hemora`) |
| `JWT_SECRET` | yes | Shared with the server **byte-for-byte** |
| `JWT_ISSUER` / `JWT_AUDIENCE` | recommended | Defaults `hemora:auth` / `hemora:api`; must match the server |
| `IMGBB_API_KEY` | optional | Enables imgBB avatar uploads; falls back to compressed data URLs |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | optional | Gemini chatbot (`GEMINI_MODEL` defaults to `gemini-2.5-flash`) |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | optional | OpenAI chatbot fallback if Gemini is not set (`OPENAI_MODEL` defaults to `gpt-4o-mini`) |

### 3. Run the API first
```bash
cd ../server
npm install
# configure .env (MONGODB_URI, DB_NAME=hemora, JWT_SECRET, CLIENT_URL=http://localhost:3000)
npm run dev            # http://localhost:5000
```

### 4. Run the client
```bash
cd client
npm install
npm run seed           # optional but recommended — demo accounts, requests, funds, messages
npm run dev            # http://localhost:3000
```

### Demo accounts (after `npm run seed`)

All seeded accounts share the password **`HemoraDemo#2026`**. The login page also has quick-fill chips.

| Role | Email | Notes |
| --- | --- | --- |
| **Admin** | `admin@hemora.test` | Nusrat Jahan — users, all requests, inbox, analytics |
| **Volunteer** | `volunteer@hemora.test` | Tanvir Hasan — all requests (status only) + analytics |
| **Donor** | `donor@hemora.test` | Ayesha Rahman — owns 9 requests across all statuses |
| Extra donors | `rafiul@`, `sumaiya@`, `mahmudul@`, `farhana@`, `shahriar@`, `nabila@`, `imran@`, `sadia.afrin@`, `rakibul@`, `tahmina@`, `arif@`, `mitu@`, `jannatul@`, `sajid@`, `mehedi@`, `tahsin@hemora.test` | Spread across districts, upazilas and blood groups |
| Blocked demo | `kamal@hemora.test` | Seeded as **blocked** — try `admin` → All users → Unblock, or attempt login to see the blocked message |

Seeded data: 20 accounts, 22 donation requests (11 pending, 3 in progress, 5 done, 3 canceled), 12 paid Care Fund contributions (৳27,500), 5 contact messages. The seed is **idempotent** — re-run `npm run seed` any time to reset demo data without touching real accounts.

To promote any existing real account to admin:
```bash
npm run make-admin -- someone@example.com
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Turbopack) on port 3000 |
| `npm run build` | Production build |
| `npm start` | Start the production server |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run seed` | Seed/reset demo data (uses `.env.local`) |
| `npm run make-admin -- <email>` | Promote an existing user to admin |

---

## How Authentication Works (end to end)

1. `LoginForm` calls `signIn.email` (Better Auth). A blocked account is rejected by the session-create hook; the login page also handles `?error=blocked` (e.g. from a blocked server session) by signing out.
2. After sign-in, `AuthTokenBridge` / `getAuthHeaders()` calls `GET /api/backend-token`, which reads the Better Auth session and signs a 1-day HS256 JWT (`{ uid, email, name, role }`) with `JWT_SECRET`, issuer and audience.
3. `authedFetch()` sends `Authorization: Bearer <jwt>` to the Express API; on `401` it clears the cache, refreshes the token once and retries.
4. Express `verifyJWT` verifies the signature **and reloads the user from MongoDB**, so blocks (`403`) and role changes apply instantly without logging out.
5. The JWT is kept in module memory only (never localStorage), so XSS cannot exfiltrate it.
6. Admin block → the server deletes that user's Better Auth sessions; the client's `proxy.js` cookie check plus server-side `requireUser` bounce them back to `/login`.

---

## Deployment

### Client → Vercel
1. Push this `client` repository to GitHub and import it in Vercel (leave Root Directory at the repository root; if you use a single monorepo containing `client/` and `server/`, set Root Directory to `client`).
2. Environment variables (Production):
   - `NEXT_PUBLIC_APP_URL=https://<your-app>.vercel.app`
   - `NEXT_PUBLIC_BETTER_AUTH_URL=https://<your-app>.vercel.app`
   - `BETTER_AUTH_URL=https://<your-app>.vercel.app`
   - `BETTER_AUTH_TRUSTED_ORIGINS=https://<your-app>.vercel.app`
   - `NEXT_PUBLIC_API_URL=https://<your-api>.onrender.com`
   - `BETTER_AUTH_SECRET`, `BETTER_AUTH_MONGODB_URI`, `BETTER_AUTH_DB_NAME=hemora`
   - `JWT_SECRET`, `JWT_ISSUER=hemora:auth`, `JWT_AUDIENCE=hemora:api` (identical to the server)
   - Optional: `IMGBB_API_KEY`, `GEMINI_API_KEY` / `OPENAI_API_KEY`
3. Deploy. Build command `npm run build`, output is handled by Next.js.

### API → Render
Follow [`../server/README.md`](../server/README.md) (`render.yaml` blueprint). Set `CLIENT_URL` to your Vercel origin so CORS and Stripe redirects point at the deployed client. Use the **same MongoDB database** for both services.

### Stripe (optional)
Set `STRIPE_SECRET_KEY` (and optionally `STRIPE_WEBHOOK_SECRET` pointing at `https://<api-host>/api/funds/webhook`) on the server to switch the Care Fund from the sandbox checkout to real Stripe Checkout automatically. No client changes are needed — the client follows whatever `url` and `provider` the API returns.

### Post-deploy checklist
- [ ] Register a fresh account, sign in, and confirm dashboard access.
- [ ] `GET /health` on the API returns `{ ok: true }`.
- [ ] `/funding` → Give Fund completes (Stripe or sandbox) and appears in the ledger.
- [ ] Admin → All users: three-dot actions work; blocked user cannot sign in.
- [ ] No console/CORS errors; direct reloads on `/dashboard/*`, `/funding`, `/donation-requests/[id]` do not redirect incorrectly.

---

## Notes & Limitations

- **Sandbox payments** move no real money and are clearly labelled. With no Stripe keys, `/funding` → Give Fund creates a pending record and opens `/payment/sandbox?fund_id=…`, which settles instantly and adds the entry to the ledger.
- **Avatars**: if `IMGBB_API_KEY` is absent, compressed avatar images are stored as small data URLs in MongoDB so registration still works out of the box.
- **Chatbot**: without an AI key the assistant answers from a local blood-donation knowledge base and recommends calling `999` / `16263` for emergencies. It always appends a medical disclaimer and is not a substitute for professional care.
- **Donor search privacy**: results are never preloaded; they only appear after an explicit blood group + district search, and only active (non-blocked) users with a matching blood group are returned.
- **Demo credentials** are for evaluation only — rotate `JWT_SECRET`/`BETTER_AUTH_SECRET`, re-run the seed or delete `@hemora.test` accounts before any public launch.

---

Built for the Programming Hero Assignment 10 — *Blood Donation Application*. Brand, design system and code for **Hemora**.
