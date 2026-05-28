# Homescape — Agent Context & Repository Guidelines

> ⚠️ **CRITICAL RULE FOR ALL AGENTS**: Do NOT change, refactor, rename, or remove ANY existing code, logic, design, route, component, or configuration unless the user has **explicitly and directly asked** for that specific change in the current conversation. This includes stylistic preferences, color choices, naming conventions, file structure, and business logic. When in doubt — ask, don't act.

---

## 1. What Is Homescape?

**Homescape** is a Nepal-focused property rental marketplace built as a Final Year Project (FYP). It connects **landlords** who want to list and rent out properties with **tenants** who are looking for short-term or long-term rentals.

### Business Model & User Roles

There are three distinct user roles:

| Role | Access | Key Actions |
|------|--------|-------------|
| **Tenant** | `/dashboard`, `/property/[id]`, `/manage-listings` | Browse, book visits, pay for rental, post vacancy notice |
| **Landlord** | Same as Tenant + `/create-property`, `/edit-property`, manage-listings | List properties, post vacancy announcements, manage rentals |
| **Admin** | `/admin/dashboard`, `/admin/property/[id]` | Approve/reject listings, view all properties, filter by user email, paginated view |

Role is stored in **Clerk session claims** (`sessionClaims.metadata.role`). Admin role redirects automatically to `/admin/dashboard` via middleware.

### Geographic Scope

Properties are scoped to **20 cities in Nepal** (enum `Location`): Kathmandu, Pokhara, Lalitpur, Bhaktapur, Biratnagar, Birgunj, Dharan, Nepalgunj, Butwal, Dhangadhi, Itahari, Hetauda, Janakpur, Bharatpur, Chitwan, Lumbini, Gorkha, Ilam, Tansen, Dhulikhel.

### Property Types (enum `PropertyType`)

`HOUSE`, `APARTMENT`, `VILLA`, `COMMERCIAL_SPACE`, `ROOM`

---

## 2. Design System & Visual Identity

- **Primary brand color**: `#789274` (olive-green) — used for buttons, badges, highlights, borders
- **Dark variant**: `#5a6d56`
- **Font**: Poppins (implied throughout the codebase)
- **Design philosophy**: Glassmorphism cards, rounded corners (`rounded-2xl`, `rounded-[2rem]`), shadow layers, `backdrop-blur-xl`, micro-animations via Framer Motion
- **Color Token**: In Tailwind config, `bg-primary` and `text-primary` map to `#789274`
- **Background**: `bg-gray-50` for page backgrounds, white cards with `border border-gray-100`
- **Icons**: `lucide-react` and `react-icons` (specifically `react-icons/fa`)

Do **not** change theme colors, font, or component styling without explicit instruction.

---

## 3. Project Structure & Module Organization

```
app/
  page.tsx                      → Landing page (public, no auth)
  layout.tsx                    → Root layout
  globals.css                   → Global styles
  _landingPage-sections/        → All landing page sections (Hero, Features, HowItWorks, CTA, RoomShowcase, UpcomingVacancies, About, FAQ, Footer)
  (auth)/                       → Clerk sign-in / sign-up pages
  (dashboard)/                  → Protected tenant/landlord area
    dashboard/                  → Property browse with filters
    property/[id]/              → Property detail page
    create-property/            → Landlord: new listing form
    edit-property/              → Landlord: edit existing listing
    manage-listings/            → Tenant: Khalti payment callback + rental management
    about-us/                   → About page (also embedded in landing)
  (api)/
    webhooks/                   → Clerk webhook (Svix verified) for syncing users to DB
  admin/
    dashboard/                  → Admin property management (paginated, email filtered)
    property/[id]/              → Admin: approve/reject individual listing

actions/                        → Next.js Server Actions ("use server")
  createProperty.ts             → Upload images to Cloudinary, create Property + PropertyImages
  updateProperty.ts             → Edit existing property data
  deleteProperty.ts             → Remove a property
  approveListings.ts            → Set isListed=true, send approval email + WhatsApp notification
  rejectListings.ts             → Set isListed=false, send rejection email
  bookVisit.ts                  → Create Visit record (PHYSICAL or VIRTUAL, status PENDING)
  cancelBooking.ts              → Cancel a rental booking
  Payment.ts                    → Khalti payment initiation (epayment/initiate)
  CheckPaymentStatus.ts         → Khalti payment lookup (epayment/lookup)
  sendEmail.ts                  → Nodemailer email sender (HTML templated)
  sendWhatsapp.ts               → WhatsApp stub (TODO: Twilio/WhatsApp Business API)
  vacancyAnnouncement.ts        → createVacancyAnnouncement, createTenantVacancyNotice, removeVacancyAnnouncement

components/
  NavBar.tsx                    → Authenticated dashboard navbar (Clerk UserButton, context-aware link)
  PropertyCard.tsx              → Reusable card for property listings
  FilterProperty.tsx            → Search/filter sidebar component
  ui/                           → Radix-based ShadCN primitives (button, dialog, select, etc.)

lib/
  db.ts                         → Prisma singleton client (global cache pattern for dev)
  types.ts                      → All shared TypeScript types (TProperty, TSearchParams, Location, PropertyType, etc.)
  vacancy.ts                    → Vacancy helper functions (getDaysUntilVacancy, getVacancyBadge, etc.) and constants
  utils.ts                      → Tailwind cn() utility
  getFunctions/getData.ts       → getPropertyDetails() data fetch
  zodSchema/zod.ts              → createPropertyPayload schema (Zod validation)

prisma/
  schema.prisma                 → PostgreSQL schema
  migrations/                   → Prisma migration history

middleware.ts                   → Clerk auth middleware (public/protected/admin route groups, auto-redirect admin)
types/                          → Additional TS declaration files
public/                         → Static assets (background_interior.png, logo.png, etc.)
```

---

## 4. Database Schema (Prisma / PostgreSQL)

```
User              → userId (Clerk ID), name, profileUrl
  ↳ Emails[]      → linked email addresses (from Clerk webhook)
  ↳ Property[]    → properties this user owns (as landlord)
  ↳ Rental[]      → properties this user is renting (as tenant)
  ↳ Visit[]       → visit bookings made by this user
  ↳ Payment[]     → payment records for this user
  ↳ Reviews[]     → reviews written by this user

Property          → id, userId (landlord), location (enum), category (enum), price (Int, NRs/month),
                    noOfRooms, noOfBathrooms, description, latitude, longitude
                    isListed (default false — must be admin approved)
                    isBooked (default false — set true on Khalti payment success)
  ↳ PropertyImages[] → Cloudinary image URLs
  ↳ Reviews[]
  ↳ Rental[]
  ↳ Visit[]
  ↳ Payment[]
  ↳ VacancyAnnouncement? (one per property, unique)

VacancyAnnouncement → propertyId (unique), vacantFrom (DateTime), notes, postedBy (LANDLORD|TENANT), postedByUserId

Visit             → propertyId, userId, visitType (VIRTUAL|PHYSICAL), date, status (PENDING|APPROVED|REJECTED)

Payment           → Full Khalti payment metadata (pidx, tidx, transaction_id, status, amount, etc.)

Rental            → propertyId, userId (tenant), timestamps
```

**Key business rules baked into the schema:**
- A property is only shown on the browse page when `isListed=true AND isBooked=false`
- Only one `VacancyAnnouncement` per property at a time (unique constraint on `propertyId`)
- Admin manually sets `isListed=true` via `approveListings.ts`; payment sets `isBooked=true` via db transaction

---

## 5. Core User Flows

### Landlord Flow
1. Sign up → Clerk creates user → webhook syncs to DB (`/api/webhooks`)
2. Create property (`/create-property`) → images uploaded to Cloudinary → `isListed=false` (pending approval)
3. Admin approves → email + WhatsApp sent → `isListed=true`
4. Property visible on `/dashboard` browse
5. Tenant pays → `isBooked=true`, `Rental` record created
6. Landlord can post vacancy from landing page `UpcomingVacanciesSection` or `manage-listings`

### Tenant Flow
1. Sign up → browse `/dashboard` (filterable by location, category, rooms, bathrooms, price sort)
2. Click property → `/property/[id]` detail page
3. Book visit (physical/virtual) via `BookVisitDialog`
4. Rent property via `BuyPropertyDialog` → Khalti payment opens in new window
5. On return to `/manage-listings` with Khalti params → payment verified → `isBooked=true`, `Rental` created
6. Tenant can post vacancy notice (if they have an active rental)

### Admin Flow
1. Login → auto-redirected to `/admin/dashboard`
2. View all properties (paginated, filterable by user email)
3. Click into property → approve or reject → sends email notification

---

## 6. Third-Party Integrations & Environment Variables

| Service | Purpose | Env Var |
|---------|---------|---------|
| **Clerk** | Authentication, session, user management | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET` |
| **Cloudinary** | Property image storage & CDN | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, Cloudinary SDK auto-config |
| **Khalti** | Nepal payment gateway (eSewa alternative) | `NEXT_PUBLIC_KHALTI_SECRET_KEY`, `KHALTI_INITIATE_PAYMENT_API_URL`, `KHALTI_VERIFY_PAYMENT_API_URL` |
| **Nodemailer** | Email notifications (approval/rejection) | SMTP credentials in env |
| **PostgreSQL** | Primary database | `DATABASE_URL` |
| **Leaflet / react-leaflet** | Property map on detail page | No env var needed |
| **WhatsApp** (stub) | Approval notifications | TODO: Twilio integration — currently just console.log |

**Khalti flow**: `initializePayment` → redirect to `payment_url` in new window → user pays → Khalti redirects back to `/manage-listings?pidx=...&status=...` → `checkPaymentStatus(pidx)` verifies → db transaction creates Payment + Rental + sets isBooked.

---

## 7. Key Architectural Patterns

- **Server Components by default** — data fetching happens at page level using `await db.*` directly (no separate API layer for reads)
- **Server Actions** (`"use server"`) — all mutations go through `actions/`, never through client-side fetch
- **Clerk middleware** — handles auth gates; admin role auto-redirects; public routes: `/`, `/sign-in`, `/sign-up`, `/api/webhooks(.*)`
- **Prisma singleton** — `lib/db.ts` uses `globalForPrisma` to avoid connection exhaustion in dev hot-reload
- **Zod validation** — `createPropertyPayload` validates property form data before DB write
- **revalidatePath** — used after every mutation to refresh affected pages (no manual cache invalidation needed)
- **Framer Motion** — used in Hero section and other landing components for entrance animations
- **html2pdf.js** — used in `PrintPropertyButton` for PDF export of property detail page

---

## 8. Landing Page Sections (in order)

1. `LandingNavbar` — public navbar with sign-in/sign-up CTA
2. `Hero` — animated card with "Live Anywhere, Rent with Ease" copy + Get Started / Browse Properties CTAs
3. `FeaturesSection` — two feature cards: Become a Landlord / Find a Place to Stay
4. `HowItWorksSection` — 3-step grid: Search/List → Connect Securely → Complete Transaction
5. `CTASection` — full-width olive-green section with dual CTAs
6. `RoomShowcaseSection` — sample room/property cards
7. `UpcomingVacanciesSection` — **live DB data**: shows upcoming vacancy announcements (sorted by nearest vacantFrom date), also renders `LandingVacancyForm` for logged-in landlords/tenants to post their own vacancy notices
8. `About` — about-us page embedded inline
9. `FAQSection` — accordion-style FAQ cards
10. `Footer`

---

## 9. Vacancy Announcement System

A unique feature — both landlords and tenants can post notices:

- **Landlord**: Can post for any property they own (`isListed=true` required for `myProperties` query)
- **Tenant**: Can post only if they have an active `Rental` record for that property
- **Max notice**: 180 days (`MAX_VACANCY_NOTICE_DAYS`)
- **Max notes**: 300 chars (`MAX_VACANCY_NOTES_LENGTH`)
- **One per property**: upsert pattern — updating replaces the existing notice
- **Removal**: Landlord can always remove; tenant can only remove their own post
- **Public visibility**: Landing page shows all announcements with `vacantFrom >= now`, ordered by soonest first, limited to 6

Helper functions in `lib/vacancy.ts`:
- `getDaysUntilVacancy(date)` → number of days
- `getVacancyBadge(days)` → label + CSS class (Available Now / Available Soon / Upcoming Vacancy)
- `getPosterBadge(postedBy)` → Tenant Notice / Landlord Posted badge
- `formatVacancyDate(date)` → locale `en-NP` formatted date string
- `getPropertyTitle(category, location, noOfRooms)` → human-readable title like "3BHK Apartment in Kathmandu"

---

## 10. Build, Test, and Development Commands

Use `npm install` to install dependencies and trigger `prisma generate` (via `postinstall`).

```bash
npm run dev     # prisma generate && next dev
npm run build   # prisma generate && next build
npm run start   # next start (production)
npm run lint    # next lint (ESLint with next/core-web-vitals + next/typescript)
```

Run all commands from the **repository root** (`/Users/sikhagajmer/Projects/Homescape`).

> No dedicated test runner exists. Validate changes with `npm run lint` → `npm run build` → manual browser testing on affected routes.

---

## 11. Coding Style & Naming Conventions

- **TypeScript strict mode** with `@/*` import alias
- **2-space indentation**, **double quotes**, **semicolons**
- `PascalCase` for React components (`PropertyCard.tsx`, `BookVisitDialog.tsx`)
- `camelCase` for functions, variables, and server actions (`createProperty.ts`, `cancelBooking.ts`)
- Route-specific components live under their route's `_component(s)/` folder
- Generic reusable primitives go in `components/ui/`
- Server actions always start with `"use server"` directive and live in `actions/`
- Data fetch helpers go in `lib/getFunctions/`
- Type definitions go in `lib/types.ts`

---

## 12. Commit & Pull Request Guidelines

Prefer clear imperative commit messages:
- ✅ `fix: payment status polling on manage-listings callback`
- ✅ `feat: add vacancy notice countdown to landing page`
- ❌ `bug fix`, `navbar issue fixed`

Pull requests must include:
- Description of what changed and why
- Screenshots for any UI changes
- Notes on any schema/migration changes: run `prisma migrate dev`
- Notes on any new env vars needed
- Verification: `npm run lint` + `npm run build` + manual route test
