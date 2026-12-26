# ProjectHub

**ProjectHub** is a full-stack academic project marketplace and custom project development platform built for Diploma, Engineering, B.Tech, BE, BCA, BSc, and MCA students. Students can browse ready-made academic projects, purchase and unlock source code/documentation via Razorpay, request custom-built projects with milestone tracking, and book academic services (guidance, documentation, and technical support).

---

## Key Features

### Student Portal
- **Authentication & Profiles** (`register.html`, `login.html`, `profile.html`): Supabase Auth signup/login with auto-generated Student IDs (`PH-YYYY-XXXX`), academic profile fields, and avatar uploads.
- **Explore & Project Details** (`explore-projects.html`, `project-details.html`): Search, filter by 12 technical categories, technology stack, difficulty level, and project type; save projects to Wishlist.
- **Custom Project Requests** (`custom-project.html`): Submit custom project requirements with reference file uploads (`REQ-YYYY-XXXX`), receive admin quotations, accept/reject quotes, and track progress across 9 stages.
- **Student Dashboard & My Projects** (`dashboard.html`, `my-projects.html`): Overview of purchases, wishlist, custom requests, and payment history, plus secure short-lived signed downloads for purchased deliverables.
- **Services & Contact** (`services.html`, `contact.html`): Request Project Guidance, Project Documentation, or Technical Support; submit contact inquiries; browse dynamic FAQs.

### Admin Dashboard (`admin.html`)
- Role-based access control (`profiles.role = 'admin'`) enforced via Supabase Row Level Security (RLS).
- Manage students, projects (create/edit/publish/delete), categories, custom project quotations & delivery files, orders, payments, team members, contact messages, FAQs, and site content.

### Security & Payments
- **Supabase PostgreSQL + RLS**: Strict row-level policies isolating student data, orders, and private storage buckets.
- **Supabase Edge Functions (Deno/TypeScript)**:
  - `create-razorpay-order`: Server-side Razorpay order creation using database prices/quotations.
  - `verify-razorpay-payment`: Server-side HMAC-SHA256 signature verification before unlocking access.
  - `razorpay-webhook`: Asynchronous server-to-server `payment.captured` webhook handler.
  - `get-signed-download`: Issues 120-second signed URLs from private storage only after verifying paid status.

---

## Tech Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+), Font Awesome 6.5, Google Fonts (`Inter`, `Plus Jakarta Sans`)
- **Backend / BaaS**: Supabase (PostgreSQL, Auth, Storage, Row Level Security, Edge Functions on Deno)
- **Payments**: Razorpay Checkout & Orders API
- **Hosting**: Vercel (static frontend with security headers via `vercel.json`)

---

## Project File Structure

```text
ProjectHub/
├── index.html                  # Landing page (hero, categories, team, CTA, footer)
├── explore-projects.html       # Project catalog with category, tech, and search filters
├── project-details.html        # Detailed project view, screenshots, features, and checkout
├── custom-project.html         # Authenticated custom project request submission form
├── services.html               # Project guidance, documentation, and technical support requests
├── contact.html                # Contact form, contact details, and expandable FAQ accordion
├── login.html                  # Student login page
├── register.html               # Student registration page with academic details & avatar upload
├── dashboard.html              # Student dashboard overview & summary metrics
├── my-projects.html            # 5-tab student workspace (Purchases, Wishlist, Custom Requests, Tracking, Payments)
├── profile.html                # Student profile viewer/editor & password management
├── admin.html                  # Role-protected Admin Dashboard
├── 404.html                    # Branded custom 404 error page
│
├── assets/
│   ├── icons/                  # Custom icon assets
│   ├── images/                 # Project preview images (lunaguard-ai.png, ecosort-ai.jpg, qr-generator.png)
│   └── logos/                  # Brand logo & favicon (projecthub-logo.svg)
│
├── css/
│   ├── style.css               # Core design system, variables, layout, components
│   ├── animations.css          # Reveal animations, card border effects, shimmer placeholders
│   ├── auth.css                # Login & registration page styles
│   ├── dashboard.css           # Student dashboard, tabs, tables, and profile styles
│   ├── admin.css               # Admin sidebar, sections, and management table styles
│   └── responsive.css          # Mobile & tablet breakpoints
│
├── js/
│   ├── supabase-config.js      # Supabase client initialization, site contact config, global helpers
│   ├── main.js                 # Sticky header, mobile menu, scroll reveals, site_content hydration, legal modals
│   ├── auth.js                 # Session sync, header auth UI, login/register/logout handlers
│   ├── projects-data.js        # Local fallback/sample project definitions (window.LOCAL_PROJECTS_DATA)
│   ├── projects.js             # Category rendering, project filtering, wishlist, and project details logic
│   ├── custom-project.js       # Custom project form prefill, reference file upload, and submission
│   ├── dashboard.js            # Student dashboard stats & My Projects 5-tab data loading
│   ├── payment.js              # Razorpay checkout flow & signed download requests via Edge Functions
│   ├── profile.js              # Profile editing, avatar updates, and account settings
│   ├── services.js             # Service request modal and Supabase submission
│   ├── contact.js              # Contact form submission & dynamic FAQ accordion
│   ├── team-data.js            # Team member placeholders & Supabase team_members hydration
│   └── admin.js                # Admin access gate, data fetching, CRUD actions, and management tables
│
├── supabase/
│   ├── schema.sql              # Database tables, sequences, triggers, seed categories, storage buckets
│   ├── policies.sql            # Row Level Security (RLS) policies for tables and storage buckets
│   ├── seed-projects.sql       # Optional seed script for the 3 showcase projects with real UUIDs
│   └── functions/
│       ├── create-razorpay-order/
│       │   └── index.ts        # Edge Function: creates Razorpay order for ready-made or custom projects
│       ├── verify-razorpay-payment/
│       │   └── index.ts        # Edge Function: verifies Razorpay HMAC-SHA256 payment signature
│       ├── razorpay-webhook/
│       │   └── index.ts        # Edge Function: handles Razorpay payment.captured webhook events
│       └── get-signed-download/
│           └── index.ts        # Edge Function: generates 120s signed URLs for paid resources
│
├── .env.example                # Environment variable template (safe to commit)
├── .env                        # Local environment variables (gitignored - never commit)
├── .gitignore                  # Git ignore rules (.env, .vercel/, OS & editor files)
├── .prettierrc                 # Code formatting configuration
├── .vercelignore               # Files excluded from Vercel deployment (supabase/, README.md, .env.example)
├── vercel.json                 # Vercel security headers (CSP, HSTS) & static asset caching
├── robots.txt                  # Search engine crawler directives
├── sitemap.xml                 # XML sitemap for public pages
├── LICENSE                     # Apache License 2.0
├── IMPROVEMENTS.txt            # Actionable audit of bugs, security hardening, and feature improvements
└── README.md                   # Project documentation
```

---

## Database & Storage Overview

### Tables (`supabase/schema.sql`)
| Table | Purpose |
| :--- | :--- |
| `profiles` | Student & admin profiles linked to `auth.users`, auto-created via `handle_new_user()` trigger |
| `projects` | Ready-made academic projects catalog (`is_published`, pricing, media, resource paths) |
| `wishlist` | Student saved projects |
| `orders` | Ready-made project orders and Razorpay order/payment IDs |
| `custom_requests` | Custom project requests, quotations, 9-stage status tracking, and delivery paths |
| `payments` | Unified payment transaction log (`ready_made` and `custom`) |
| `contact_messages` | Public & authenticated contact form submissions |
| `team_members` | Team member profiles displayed on the home page |
| `service_requests` | Requests for Project Guidance, Documentation, or Technical Support |
| `faqs` | Dynamic FAQ items managed from the Admin Dashboard |
| `project_categories` | 12 pre-seeded academic project categories |
| `site_content` | Key-value store for hero image, official email, phone, WhatsApp, and social URLs |

### Storage Buckets
- **Public**: `avatars`, `project-media`
- **Private** (accessed via `get-signed-download` or owner/admin RLS): `project-resources`, `custom-references`

---

## Setup & Deployment

### 1. Supabase Database & Storage
1. Create a new Supabase project.
2. Open the **SQL Editor** and run `supabase/schema.sql`.
3. Run `supabase/policies.sql` to enable RLS and storage access policies.
4. To create an Admin account, register a normal account via `register.html`, then update their role in Supabase SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```

### 2. Supabase Edge Functions & Secrets
Deploy the four Edge Functions using the Supabase CLI:
```bash
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
supabase functions deploy razorpay-webhook
supabase functions deploy get-signed-download
```

Set the required secrets in Supabase:
```bash
supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxxxxxxx
supabase secrets set RAZORPAY_KEY_SECRET=xxxxxxxx
supabase secrets set RAZORPAY_WEBHOOK_SECRET=xxxxxxxx
supabase secrets set ALLOWED_ORIGIN=https://projecthub-platform.vercel.app
```
*(Supabase automatically injects `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` into Edge Functions.)*

### 3. Frontend Configuration
Update `js/supabase-config.js` with your public Supabase project URL and public anon/publishable key:
```js
const SUPABASE_URL = "https://<your-project-ref>.supabase.co";
const SUPABASE_ANON_KEY = "<your-public-anon-key>";
```
*(Never place `SUPABASE_SERVICE_ROLE_KEY` or `RAZORPAY_KEY_SECRET` in frontend files.)*

### 4. Local Development & Vercel Deployment
Because this is a static frontend, you can serve it locally with any static server (e.g., VS Code Live Server, `npx serve .`, or `python -m http.server 8000`) and deploy directly to Vercel:
```bash
vercel --prod
```

---

## License

Licensed under the [Apache License 2.0](LICENSE).
