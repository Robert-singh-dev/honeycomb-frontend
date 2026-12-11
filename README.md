# Honeycomb Headless Next.js Frontend

Headless Next.js 16 (App Router) frontend for **Honeycomb Creative Support** (`https://www.honeycombindia.net/`), powered by the WordPress REST API, ACF Pro Flexible Content (`page_components`), Yoast SEO metadata, and Bootstrap 5 + Honeycomb `honeycomb0` theme stylesheets.

## Requirements

- Node.js 20.9 or newer
- npm
- Access to the WordPress REST API (`https://www.honeycombindia.net/wp-json`)

## Environment Setup

Copy `.env.example` to `.env.local` (or update `.env`) with:

```env
WORDPRESS_API_URL=https://www.honeycombindia.net
NEXT_PUBLIC_SITE_URL=http://localhost:3000
WORDPRESS_SECTIONS_FIELD=page_components
WORDPRESS_HOME_PAGE_ID=13
WORDPRESS_HOME_PAGE_SLUG=home
WORDPRESS_ENABLE_CACHE=true
```

Optional webhook revalidation secret (used by `POST /api/revalidate`):

```env
WORDPRESS_REVALIDATE_SECRET=your-secret
```

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — start development server
- `npm run build` — create production build
- `npm run start` — run production server
- `npm run lint` — run ESLint checks
- `npx tsc --noEmit` — run TypeScript checks

## Architecture Overview

- **`src/app/[[...slug]]/page.tsx`** — catch-all WordPress page renderer supporting `/` (home page ID `13`) and all nested WordPress pages via `getPageByPath`. Prepares media + unexposed sections via `preparePageSections` and exports Yoast metadata.
- **`src/app/blog/page.tsx` & `src/app/blog/[slug]/page.tsx`** — blog archive page and single blog post view (`SingleBlogView`) with auto-numbered H2 table of contents (`src/lib/article-toc.ts`), FAQ accordion, share controls, and related posts.
- **`src/app/portfolio/page.tsx` & `src/app/portfolio/[slug]/page.tsx`** — filterable portfolio archive and portfolio item detail pages.
- **`src/components/SectionRenderer.tsx` & `src/lib/section-registry.ts`** — maps all 49 `honeycomb0` ACF Flexible Content `acf_fc_layout` keys to React section components under `src/components/sections/`, each paired with its CSS in `src/styles/flexible/`.
- **`src/lib/wordpress.ts` & `src/lib/honeycomb-hydrate.ts`** — WordPress REST client with optional `"use cache"` tags and server-side HTML hydration for ACF fields not exposed in REST responses (`show_in_rest: 0`).
- **API routes**:
  - `GET /api/blog` (`src/app/api/blog/route.ts`) — paginated, category-filtered blog search endpoint.
  - `POST /api/contact` (`src/app/api/contact/route.ts`) — forwards Contact Form 7 submissions (forms `19327` and `19326`) to WordPress.
  - `POST /api/revalidate` (`src/app/api/revalidate/route.ts`) — cache tag and path invalidation webhook.
