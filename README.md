# Community Forest Ecotourism — UI + Functional Admin Dashboard

A responsive React + Vite frontend for a Cambodian community forest ecotourism website, with a working administration dashboard.

## Included

**Public website**
- One scrolling page with Home, About, Destinations, Experiences, Gallery and Contact sections
- Sticky navigation that highlights the section you are viewing (and smooth-scrolls on click)
- Khmer / English language toggle for the whole page
- Booking request modal that saves a real booking with a reference number
- Contact form that saves a real message to the admin inbox
- Destinations and gallery read live from the same data the dashboard edits

**Admin dashboard**
- Email + password login with a hashed password and 8-hour session
- Dashboard: real counts (total/pending bookings, active destinations, unread messages), real 12-month booking chart, top destinations, latest messages
- Destinations: create, edit, delete, publish/hide, image preview
- Bookings: search, status tabs, confirm/cancel, detail view, delete, CSV export
- Gallery: add by URL or upload a local image (max 1.5 MB), rename captions, delete
- Messages: read/unread, search, reply by email, delete
- Settings: website details, change login email/password, JSON backup export/import, reset demo data

## Requirements
- Node.js 18+ recommended
- npm

## Run locally on Windows
1. Open the project folder in VS Code.
2. Open a terminal in that folder.
3. Install dependencies (already installed in this copy):

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the printed URL (usually `http://localhost:5173`).

## URLs

| Page | URL |
| --- | --- |
| Public website | `http://localhost:5173/` |
| Admin dashboard | `http://localhost:5173/admin` |

The two are separate URLs in the same React app. Browser back/forward works, the admin URL can be bookmarked or opened directly, and a reload keeps you where you are.

If you host the built `dist/` folder on static hosting that does not support SPA rewrites, use the hash form `https://your-site/#/admin` instead of `/admin`. To make `/admin` work on static hosting, add a rewrite so unknown paths fall back to `index.html` (Vite's dev server and `npm run preview` already do this).

## Admin login

Open `http://localhost:5173/admin` directly, or use the footer “Admin portal” link or the floating button in the bottom-right corner.

| Field | Value |
| --- | --- |
| Email | `admin@communityforest.org` |
| Password | `Forest@2026` |

The account is created in the browser on first sign-in. Change both credentials in **Settings → Administrator access**.

## Where data lives
- All records (bookings, destinations, gallery, messages, settings) are stored in **localStorage** under `cfet-db-v1`.
- The admin session lives in **sessionStorage** and expires after 8 hours.
- Data is per browser and per device. Use **Settings → Export backup** to move it.

## Build
```bash
npm run build
```

Static production output is generated in `dist/`.

## Customize
- Public single page: `src/main.jsx`
- Admin screens: `src/admin/`
- Data store, seed content, auth: `src/lib/db.js`
- Formatting/CSV helpers: `src/lib/format.js`
- Styles and responsive layout: `src/styles.css`
- Site title and metadata: `index.html`

## Important limitations
This is a frontend prototype with browser-side persistence, not a production multi-user system:
- No server, shared database, or real file hosting — each browser has its own data.
- Client-side password hashing is demonstration-grade; real deployments need a backend (e.g. Express + SQLite/Postgres) with server-side sessions and validation.
- Uploaded images are stored as base64 in localStorage and are limited in size and total storage.
- Bookings are requests, not payments; no email is actually sent.

Those are deliberate scope choices for this UI prototype. The admin screens are fully functional within those constraints.
