# Community Forest Ecotourism — UI + Functional Admin Dashboard

A responsive React + Vite frontend for a Cambodian community forest ecotourism website, with a working administration dashboard.

## Included

**Public website**
- One scrolling page with Home, About, Destinations, Experiences, Gallery, Reviews, FAQ and Contact sections
- Sticky navigation that highlights the section you are viewing (and smooth-scrolls on click); menu links come from the admin
- Khmer / English language toggle for the whole page
- Booking request modal that saves a real booking with a reference number
- Contact form that saves a real message to the admin inbox
- Destinations, experiences, gallery, reviews, FAQ and navigation all read live from the same data the dashboard edits

**Admin dashboard**
- Email + password login with a hashed password and 8-hour session
- Dashboard: real counts (total/pending bookings, active destinations, unread messages), real 12-month booking chart, top destinations, latest messages
- Destinations: create, edit, delete, publish/hide, image preview
- Experiences: create, edit, delete, publish/hide, choose an icon, reorder the public experience cards
- Navigation: add, rename, reorder, hide/show and delete public menu links (English + Khmer), pointing to a page section or a custom URL
- Reviews: add visitor testimonials with country and star rating, publish/hide, delete
- FAQ: create bilingual question/answer pairs, reorder, publish/hide, delete
- Bookings: search, status tabs, confirm/cancel, detail view, delete, CSV export
- Gallery: add by URL or upload a local image (max 1.5 MB), rename captions, delete
- Messages: read/unread, search, reply by email, delete
- Settings: administrator profile name and photo upload, validated website details, change login email/password, JSON backup export/import, reset demo data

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
- All records (bookings, destinations, experiences, navigation, reviews, FAQ, gallery, messages, settings, admin profile) are stored in **localStorage** under `cfet-db-v1`.
- Profile photos are stored as base64 data URLs, like gallery uploads, and are limited to 1.5 MB.
- Settings validation: display name (2–60 characters), site name, contact email, phone (6–15 digits), field length limits, and new passwords (8+ characters with a letter and a number). Invalid forms show inline errors and are not saved.
- Data saved by an older version is upgraded automatically: any missing content types are filled from the seed content.
- The admin session lives in **sessionStorage** and expires after 8 hours.
- Data is per browser and per device. Use **Settings → Export backup** to move it.

## Build
```bash
npm run build
```

Static production output is generated in `dist/`.

## Deploy to Vercel

This project is configured for Vercel as a static Vite SPA (`vercel.json` includes a rewrite so `/admin` works).

1. Push this repository to GitHub (already configured as `origin`).
2. In [Vercel](https://vercel.com/new), click **Add New Project** and import the GitHub repo.
3. Use these settings (Vercel usually auto-detects them):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Click **Deploy**.

After deployment:
- Public site: `https://<your-project>.vercel.app/`
- Admin dashboard: `https://<your-project>.vercel.app/admin`

CLI alternative (if you have Vercel CLI installed and logged in):
```bash
npm i -g vercel
vercel
vercel --prod
```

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
