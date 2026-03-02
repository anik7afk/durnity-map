![Durniti Map](public/banner.png)

# Durniti Map — দুর্নীতি ম্যাপ

An open-source, crowd-sourced, and fully anonymous platform for mapping political violence, corruption, and abuse of power across Bangladesh.

**Durniti** (দুর্নীতি) means *corruption* in Bengali.

This project went viral(almost) after I posted a demo on Instagram — so I decided to open-source it for anyone who wants to contribute or build on top of it.

**Watch the demo:** [instagram.com/p/DUrFmAmE11R](https://www.instagram.com/p/DUrFmAmE11R/)

> All submissions are anonymous. Reports are reviewed by an admin before appearing on the map.

---

## Features

- **Interactive map** powered by Mapbox GL JS, showing verified incidents as color-coded dots
- **60+ political parties** each with a unique color — filter by party on the homepage
- **Anonymous submissions** — no account, no login, no IP logging required
- **Evidence upload** — attach images (JPG/PNG) or audio (MP3/WAV) to reports
- **Corroboration** — other users can corroborate verified reports
- **Admin dashboard** — approve or reject pending submissions via a protected route
- **SEO-optimized case files** — each verified incident gets its own shareable page at `/report/[id]`

---

## Tech Stack

| | |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Map | [Mapbox GL JS v3](https://docs.mapbox.com/mapbox-gl-js/) |
| Database & Storage | [Supabase](https://supabase.com) (PostgreSQL + Storage) |
| Deployment | [Vercel](https://vercel.com) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Mapbox](https://account.mapbox.com) account and public access token

### 1. Clone

```bash
git clone https://github.com/sajided/durnity-map.git
cd durnity-map
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key   # server-side only

# Admin dashboard password
ADMIN_SECRET=a_strong_random_secret
NEXT_PUBLIC_ADMIN_SECRET=a_strong_random_secret

# Mapbox
NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.your_mapbox_token
NEXT_PUBLIC_MAPBOX_STYLE_URL=mapbox://styles/mapbox/dark-v11
```

> `SUPABASE_SERVICE_ROLE_KEY` is used only in server-side API routes — it is never sent to the browser.

### 4. Set up the database

In your Supabase project, open the **SQL Editor** and run the migration files in order:

1. `supabase/migrations/001_initial_schema.sql` — creates all tables and RLS policies
2. `supabase/migrations/002_category_text_and_party_list.sql` — migrates the `category` column to `TEXT`

Then create a **Storage bucket**:

- Name: `evidence`
- Public: **No** (private)
- Recommended file size limit: 10 MB

### 5. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
app/
├── page.tsx                    # Homepage — full-screen map with search and party filter
├── submit/
│   ├── page.tsx                # Anonymous incident submission form
│   └── success/page.tsx        # Post-submission confirmation
├── report/[id]/
│   ├── page.tsx                # SSR incident detail page (SEO metadata)
│   └── ReportClient.tsx        # Client-side detail view with corroboration
├── secret-login-882/
│   └── page.tsx                # Admin dashboard (login + triage)
└── api/
    ├── corroborate/            # POST — add a corroboration
    ├── flag/                   # POST — flag a report
    └── admin/
        ├── incidents/          # GET  — list incidents (admin)
        ├── approve/            # POST — approve an incident
        └── reject/             # POST — reject an incident

components/
├── Map.tsx                     # Mapbox GL JS map with GeoJSON incident layer
├── LocationPickerMap.tsx       # Mapbox location picker used in the submit form
└── IncidentDrawer.tsx          # Side drawer shown when a map dot is clicked

lib/
├── supabase.ts                 # Supabase client (anon) + admin client (service role)
├── types.ts                    # App types, INCIDENT_ENTITIES, CATEGORY_LABELS/COLORS
└── database.types.ts           # Supabase schema types (hand-maintained)

supabase/migrations/
├── 001_initial_schema.sql      # Tables, enums, indexes, RLS policies
└── 002_category_text_and_party_list.sql
```

---

## How It Works

### Submitting a report

1. Click the **+** floating button on the homepage
2. Fill in: title, location (click the map to pin), accused party, date of incident, description, and optional evidence files
3. Submit — the report enters `Pending` status and waits for admin review

### Admin review

1. Go to `/secret-login-882`
2. Enter your `ADMIN_SECRET` password
3. Review pending submissions and **Approve** or **Reject**

Approved incidents become `Verified` and appear on the public map.

**Change the admin URL path before deploying.**

### Viewing reports

- Verified incidents appear as colored dots on the map, grouped by accused party
- Click any dot to open the incident drawer
- Click **Read Full Report** to view the full case file at `/report/[id]`

---

## Category System

Each incident is tagged with the accused party or entity. The full list is defined in `lib/types.ts` as `INCIDENT_ENTITIES` — a plain object mapping a slug key to a `label` and `color`.

The project ships with **60+ Bangladeshi political parties** plus three non-political categories:

| Key | Label |
|---|---|
| `govt_police` | Govt/Police |
| `land_property` | Land/Property |
| `unknown_other` | Unknown/Other |

To add or modify a party, edit the `INCIDENT_ENTITIES` object in `lib/types.ts`. No migration is needed — the database stores the raw slug string.

---

## Database Schema

| Table | Purpose |
|---|---|
| `incidents` | Main incident records — title, description, coordinates, category, status, evidence |
| `corroborations` | Fingerprint-based corroborations tied to incidents |
| `flags` | User flags for problematic reports (admin-only read) |
| `blocked_fingerprints` | Banned device fingerprints |

Row Level Security (RLS) is enabled on all tables. The public can only read `Verified` incidents and submit new ones.

---

## Security & Privacy

- No IP addresses are stored anywhere in the codebase
- Submissions are anonymous; abuse prevention uses browser fingerprinting only
- `SUPABASE_SERVICE_ROLE_KEY` and `ADMIN_SECRET` are server-side only
- The admin dashboard URL (`/secret-login-882`) should be changed before going live

### Production checklist

- [ ] Change the admin route path
- [ ] Set all environment variables in your hosting platform
- [ ] Implement server-side EXIF stripping for uploaded images (currently unimplemented)
- [ ] Enable rate limiting on submission endpoints
- [ ] Host outside Bangladesh for legal safety

---

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting a pull request, and review our [Code of Conduct](CODE_OF_CONDUCT.md).

Areas where help is especially appreciated:

- **EXIF stripping** — strip metadata from uploaded images server-side before storing
- **Searchable party dropdown** — replace the `<select>` with a searchable combobox
- **Bengali UI** — translate the interface into Bengali (বাংলা)
- **Rate limiting** — add middleware to prevent submission spam
- **Signed storage URLs** — replace public evidence URLs with time-limited signed URLs

---

## License

This project is licensed under the **GNU General Public License v3.0**.

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)

You are free to use, modify, and distribute this software, but any derivative work must also be released under the GPL v3. See the [LICENSE](LICENSE) file for full details.

---

## Disclaimer

This platform exists to document and publicize corruption and political violence for public awareness. All reports are reviewed before publication. The project is not affiliated with any political party or organization.
