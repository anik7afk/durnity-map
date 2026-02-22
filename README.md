# Durniti Map

A crowd-sourced, anonymous platform for visualizing corruption incidents across Bangladesh. Built with Next.js, Supabase, and Leaflet.

## Features

- **Interactive Map**: Full-screen map of Bangladesh with color-coded incident pins
- **Anonymous Submissions**: Submit reports without registration or login
- **Case Files**: Detailed blog-style pages for each verified incident
- **Admin Dashboard**: Single-admin triage system for reviewing submissions
- **Privacy First**: No IP logging, anonymous submissions, EXIF stripping
- **SEO Optimized**: Dynamic metadata for search engine indexing

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **Map**: Leaflet with OpenStreetMap
- **Backend**: Supabase (PostgreSQL + Storage)
- **CAPTCHA**: Cloudflare Turnstile

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ and npm
- A Supabase account and project
- (Optional) Cloudflare Turnstile account for CAPTCHA

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migration file:
   ```sql
   -- Copy and paste contents from supabase/migrations/001_initial_schema.sql
   ```
3. Create a storage bucket named `evidence`:
   - Go to Storage → Create Bucket
   - Name: `evidence`
   - Public: No (private bucket)
   - File size limit: 10MB (adjust as needed)

### 4. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in your values:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Admin Configuration (Server-side only)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Admin Authentication
ADMIN_SECRET=your_secret_admin_password
NEXT_PUBLIC_ADMIN_SECRET=your_secret_admin_password

# CAPTCHA (Cloudflare Turnstile) - Optional for development
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
TURNSTILE_SECRET_KEY=your_turnstile_secret_key
```

**Important Security Notes:**
- `SUPABASE_SERVICE_ROLE_KEY` should NEVER be exposed to the client
- `ADMIN_SECRET` should be a strong, random password
- In production, use environment variables set in your hosting platform

### 5. Run Database Migration

In Supabase SQL Editor, run:

```sql
-- See supabase/migrations/001_initial_schema.sql
```

This creates:
- `incidents` table
- `blocked_fingerprints` table
- `corroborations` table
- `flags` table
- RLS policies

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
app/
  ├── page.tsx                 # Homepage with map
  ├── submit/
  │   ├── page.tsx             # Submission form
  │   └── success/
  │       └── page.tsx         # Success page
  ├── report/
  │   └── [id]/
  │       ├── page.tsx         # Report detail page (SSR)
  │       └── ReportClient.tsx # Client component
  ├── secret-login-882/
  │   └── page.tsx             # Admin dashboard
  └── api/
      ├── verify-captcha/      # CAPTCHA verification
      ├── corroborate/         # Corroboration endpoint
      ├── flag/                 # Flag endpoint
      └── admin/
          ├── approve/          # Admin approve
          └── reject/           # Admin reject

components/
  ├── Map.tsx                  # Main map component
  ├── LocationPicker.tsx       # Location picker for submissions
  └── Turnstile.tsx            # CAPTCHA component

lib/
  ├── supabase.ts              # Supabase client
  ├── types.ts                 # TypeScript types
  └── database.types.ts        # Database types

supabase/
  └── migrations/
      └── 001_initial_schema.sql
```

## Usage

### Submitting a Report

1. Click "Report Incident" on the homepage
2. Fill in the form:
   - Title
   - Location (click on map to set)
   - Category
   - Date of incident
   - Description
   - Evidence (images/audio)
3. Complete CAPTCHA verification
4. Submit

Reports are set to `Pending` status and require admin approval.

### Admin Dashboard

1. Navigate to `/secret-login-882`
2. Enter admin password
3. Review pending incidents
4. Approve or reject submissions

**Important**: Change the admin route path in production!

### Viewing Reports

- Click any pin on the map to see details
- Or visit `/report/[id]` directly
- Only `Verified` incidents are visible to the public

## Security Considerations

### Privacy

- **No IP Logging**: The codebase explicitly avoids storing IP addresses
- **Anonymous Submissions**: No user accounts or authentication required
- **EXIF Stripping**: Should be implemented server-side before storing images (see Phase 1.7 in plan)

### Admin Security

- Use a strong `ADMIN_SECRET` password
- Change the admin route path (`/secret-login-882`) in production
- Consider using Supabase Auth for admin instead of simple password
- Use VPN/Tor when accessing admin dashboard

### Production Checklist

- [ ] Set all environment variables in hosting platform
- [ ] Change admin route path
- [ ] Enable Cloudflare "Under Attack" mode
- [ ] Configure CORS properly
- [ ] Set up EXIF stripping for image uploads
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts
- [ ] Host servers outside Bangladesh (as per PRD)

## Development

### Adding New Features

The project follows the phased approach outlined in the PRD:

- **Phase 1 (MVP)**: Map, submissions, admin dashboard
- **Phase 2 (Archive)**: Report detail pages, SEO
- **Phase 3 (Filter)**: Advanced filters, corroboration

### Database Schema

See `supabase/migrations/001_initial_schema.sql` for the complete schema.

Key tables:
- `incidents`: Main incident records
- `corroborations`: User corroborations (fingerprint-based)
- `flags`: User flags for problematic reports
- `blocked_fingerprints`: Banned device fingerprints

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Other Platforms

The app can be deployed to any platform supporting Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## License

See LICENSE file (if applicable)

## Contributing

This is a sensitive project. Please review the PRD (`prd.md`) for context before contributing.

## Support

For issues or questions, please refer to the PRD document or create an issue in the repository.
