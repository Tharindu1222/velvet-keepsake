# Shutter Vibes admin tab: design and task briefs

Date: 2026-12-04. Project: `d:\pamod\pamod\velvet-keepsake` (Next.js 16 App Router, MySQL via `mysql2`, zod 4).

## Goal

The admin panel gets one new sidebar tab, **Shutter Vibes**, that manages everything on the public Shutter Vibes pages (`/shutter-vibes`, `/shutter-vibes/portfolio`, `/shutter-vibes/contact`), the same way the existing admin tabs manage the Velvet Keepsake wedding site. Shutter Vibes inquiries are managed separately from wedding inquiries.

## Decisions (made by the controller; user asked for "a separate tab to manage everything, like the images and inquiries tabs")

1. One route: `/admin/shutter-vibes`, with four in-page tabs: **Portfolio frames**, **Page images**, **Contact details**, **Inquiries**.
2. Content lives in the database with a static fallback (same pattern as `lib/data.ts` for `page_blocks`): if the DB errors or is empty, public pages still render the current hardcoded content.
3. Shutter inquiries use the existing `inquiries` table. They are identified by the tag the public form already writes into the message: `[Package interest: Shutter Vibes · <Portraits|Events|Brand>]`. No new inquiries column.
4. Wedding inquiries tab keeps working; it hides Shutter ones.
5. Image URLs: admin pastes a URL or uploads via the existing Cloudinary `ImageUploadField`. Pexels (`images.pexels.com`) must be allowed in the admin URL allowlist because the seeded defaults are Pexels photos.

## Data model

### Table `shutter_frames` (CRUD)
- `id` INT UNSIGNED AUTO_INCREMENT PK
- `title` VARCHAR(255) NOT NULL (1 to 120 chars)
- `category` ENUM('Portraits','Events','Brand') NOT NULL
- `image` VARCHAR(1024) NOT NULL
- `featured` TINYINT(1) NOT NULL DEFAULT 0
- `sort_order` INT NOT NULL DEFAULT 0
- `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
- INDEX on `(sort_order, id)`

Use: `/shutter-vibes/portfolio` shows all frames in order. `/shutter-vibes` "Selected frames" spread shows the first 5 `featured` frames in order (fixed 5-slot asymmetric layout; fewer featured means fewer tiles; none featured means the first 5 frames).

### Table `shutter_services` (edit only, exactly 3 rows)
- `id` INT UNSIGNED AUTO_INCREMENT PK
- `slug` VARCHAR(32) NOT NULL UNIQUE (`portraits`, `events`, `brand`)
- `label` VARCHAR(64) NOT NULL (fixed, not editable: it is also a frame category)
- `copy` TEXT NOT NULL (1 to 500 chars)
- `image_1` VARCHAR(1024) NOT NULL
- `image_2` VARCHAR(1024) NOT NULL
- `sort_order` INT NOT NULL DEFAULT 0

No create or delete endpoints.

### Settings (existing `site_settings` key/value table, via `lib/crud.ts` `readSettings` / `upsertSettings`)
Keys: `shutter_hero_image`, `shutter_closing_image`, `shutter_phone`, `shutter_email`, `shutter_address`.
Defaults when missing: hero and closing images from the current hardcoded values, contact values from `brand.phone`, `brand.email`, `brand.address` in `lib/content.ts`.

## Current hardcoded Shutter content (move into `lib/content.ts` as fallbacks and DB seed)
Read these files to extract it exactly:
- `app/shutter-vibes/page.tsx`: `HERO_IMAGE`, `services` (3 entries; use the first 2 images of each as image_1 and image_2), `spread` (5 featured titles/images), closing band image.
- `app/shutter-vibes/portfolio/page.tsx`: `frames` (9 entries, in order). The 5 featured frames are: Street portrait, Studio portrait, Live event, Editorial portrait, Team session.
- `app/shutter-vibes/contact/page.tsx` and `components/shutter/ShutterInquiryForm.tsx`: contact details usage and the tag format.

## Global constraints (apply to every task)
- Read `AGENTS.md` first. This is a modified Next.js 16: for any Next.js API not already used in this repo, read the matching guide in `node_modules/next/dist/docs/` before writing code.
- Mirror existing patterns, do not invent new ones:
  - API routes: `app/api/page-blocks/route.ts` and `app/api/page-blocks/[id]/route.ts`; settings routes: `app/api/about-settings/route.ts`.
  - Zod schemas: `lib/schemas.ts`. Data getters with fallback: `lib/data.ts` (`getPageBlocks`, `getSingletonBlock`). DB types: `lib/db.ts`. Helpers: `lib/crud.ts`, `lib/api.ts`.
  - Admin UI: `components/admin/SiteImagesManager.tsx`, `components/admin/InquiriesManager.tsx`, `components/admin/AboutManager.tsx`, `components/admin/ImageUploadField.tsx`, `components/admin/AdminSidebar.tsx`, `app/admin/(dashboard)/site-images/page.tsx`.
  - Seed: `scripts/seed-content.js` (`seedIfEmpty`). Schema: `scripts/schema.sql`. Setup: `npm run db:setup`, seed: `npm run db:seed`.
- Every mutating API route requires an admin session (same as existing routes). All SQL uses named placeholders. All input is validated with zod.
- Shell is PowerShell: no `&&`. Use `;` and `if ($LASTEXITCODE -eq 0) { ... }`.
- Never print `.env` values. Do not commit to git. Delete any temporary script you create.
- Do not change main-site (Velvet Keepsake) behavior, except the explicit inquiries filter in Task 1.
- Keep the diff narrow: no new dependencies, no extra features.
- Verification before claiming done: run `npx tsc --noEmit --pretty false` (must exit 0) and read lints on edited files.

## Task 1: Backend (schema, types, validation, data layer, API, seed)

Deliver:
1. `scripts/schema.sql`: add `shutter_frames` and `shutter_services` (idempotent `CREATE TABLE IF NOT EXISTS`).
2. `lib/db.ts`: types `ShutterFrame`, `ShutterService`, `ShutterSettings`.
3. `lib/content.ts`: static fallbacks `shutterFrames`, `shutterServices`, `shutterSettingsDefaults` (extracted from the current pages). Keep existing exports (`shutterBrand`, `shutterVibes`, `isShutterVibesPath`) intact.
4. `lib/schemas.ts`: zod schemas for frame create/update, service update (copy, image_1, image_2), settings update. Image fields use the same URL validation as other image fields. Add `images.pexels.com` to the allowed image hosts in the validator (`lib/api.ts` and/or `lib/schemas.ts`, wherever the Cloudinary/Unsplash allowlist lives) and to the allowlist in `components/admin/ImageUploadField.tsx` (a one-line host addition there is part of this task).
5. `lib/data.ts`: `getShutterFrames()`, `getFeaturedShutterFrames()`, `getShutterServices()`, `getShutterSettings()`, each with DB-first and static fallback.
6. API routes under `app/api/shutter/`:
   - `frames/route.ts`: GET (public read is fine, mirror `page-blocks` GET), POST (admin).
   - `frames/[id]/route.ts`: PUT, DELETE (admin).
   - `services/route.ts`: GET. `services/[id]/route.ts`: PUT (admin).
   - `settings/route.ts`: GET, PUT (admin). Mirror `about-settings`.
7. `app/api/inquiries/route.ts` GET: support `?brand=shutter` (only rows whose message contains `[Package interest: Shutter Vibes ·`), `?brand=velvet` (rows that do not), default unchanged (all). Use a parameterized `LIKE`.
8. `scripts/seed-content.js`: seed `shutter_frames` (9 rows, correct `featured` flags and order) and `shutter_services` (3 rows) via `seedIfEmpty`. Do not seed settings (defaults cover them).
9. Run `npm run db:setup` then `npm run db:seed`.

Acceptance (prove with evidence):
- `tsc` exit 0.
- DB has 9 frames, 3 services after seed.
- With a temporary Node script (log in using the `.env` admin credentials without printing them): POST a frame returns 201, PUT updates it, DELETE removes it; PUT a service copy then restore it; PUT settings then restore; unauthenticated POST returns 401; `GET /api/inquiries?brand=shutter` and `?brand=velvet` both return 200 for an admin session. Delete the script after.

## Task 2: Admin UI

Depends on Task 1 APIs.

Deliver:
1. `components/admin/AdminSidebar.tsx`: add `{ href: "/admin/shutter-vibes", label: "Shutter Vibes" }`.
2. `app/admin/(dashboard)/shutter-vibes/page.tsx`: renders `ShutterAdmin` (follow `site-images/page.tsx`).
3. `components/admin/shutter/ShutterAdmin.tsx`: client component with the four tabs (accessible `role="tablist"`/`tab`/`tabpanel`, same visual language as the other admin screens).
4. Tab components in `components/admin/shutter/`:
   - `ShutterFramesManager.tsx`: list frames with thumbnail, title, category, featured badge; add (title, category select, image via `ImageUploadField`, featured checkbox); edit; delete with confirm. Surface API errors; check `res.ok`.
   - `ShutterPageImagesManager.tsx`: hero image, closing band image (settings), and the three services (copy textarea, image 1, image 2; label shown read-only). Save per card.
   - `ShutterContactManager.tsx`: phone, email, address (settings), with a note that blank falls back to the main brand details. Save button.
   - `ShutterInquiriesManager.tsx`: fetch `/api/inquiries?brand=shutter`; show name, email, shoot type badge parsed from the tag, preferred date parsed from `[Preferred date: ...]` if present, message with those tag lines removed, created date; delete with confirm.
5. `components/admin/InquiriesManager.tsx`: fetch `/api/inquiries?brand=velvet` so Shutter inquiries no longer appear in the wedding list.

Acceptance (prove with evidence):
- `tsc` exit 0, lints clean on edited files.
- Using the browser tools: log in at `/admin/login` with the admin credentials from `.env` (do not print them), open `/admin/shutter-vibes`, confirm all four tabs render with real data (9 frames, 3 services), add then delete a test frame through the UI or the API, and confirm the sidebar shows the new tab. Report anything you could not verify.

## Task 3: Public wiring

Depends on Task 1 data getters.

Deliver:
1. `app/shutter-vibes/page.tsx`: async; hero image, services (`image_1`/`image_2` mapped to `ShutterService.images`), featured frames for the spread, closing image from the getters. Keep the design and spans exactly as they are; only the data source changes.
2. `app/shutter-vibes/portfolio/page.tsx`: frames from `getShutterFrames()`.
3. `app/shutter-vibes/contact/page.tsx`: phone/email/address from `getShutterSettings()`.
4. Footer on Shutter pages shows Shutter contact details: `app/layout.tsx` fetches `getShutterSettings()` and passes a `shutterContact` prop to `HomeFooter`; `HomeFooter` uses it only when `isShutterVibesPath(pathname)`. Main-site footer unchanged.
5. Follow the page caching pattern used by `app/contact/page.tsx` and `app/page.tsx` so admin edits appear on the public page without a rebuild (use `export const dynamic = "force-dynamic"` if those pages need it).

Acceptance (prove with evidence):
- `tsc` exit 0, lints clean.
- With a temporary script (admin login, no printing secrets): change a frame title and a setting through the API, confirm the new value appears in the HTML of the public page, then restore. Delete the script.
- The three public pages still render with the same markup as before when data equals the seeded defaults.
