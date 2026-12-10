# Design Gallery

A personal archive of design work, organized by category. Each design is stored as an embed URL and opened in a live, interactive viewer (iframe). A password-protected admin panel lets the owner add, edit and delete designs and categories.

## Features

- **Public gallery**: card grid of designs with category filters, text search (title and description) and client-side pagination.
- **Detail view** (`/design/[id]`): renders the design's embed URL in an iframe, with a link to open it in a new tab.
- **Admin panel** (`/admin`): single-password login, create/edit/delete designs, create/delete categories, search and paginated list.
- **REST API** (Next.js route handlers):
  - `GET /api/designs`, `POST /api/designs`
  - `GET /api/designs/[id]`, `PUT /api/designs/[id]`, `DELETE /api/designs/[id]`
  - `GET /api/categories`, `POST /api/categories`, `DELETE /api/categories/[id]`
  - `POST /api/auth/login` returns a JWT (HS256, 8 h expiry)
- **Auth middleware**: write requests (`POST`, `PUT`, `PATCH`, `DELETE`) to `/api/designs` and `/api/categories` require a `Bearer` token.
- **Embedded storage**: SQLite via `better-sqlite3`; the schema (`categories`, `designs`) is created automatically on first run.

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router, standalone output) and React 18
- TypeScript
- SQLite (`better-sqlite3`)
- TanStack Query and Axios for data fetching
- React Hook Form and Zod for form validation
- `jose` for JWT signing and verification
- CSS Modules and `lucide-react` icons

## Getting started

Requirements: Node.js 22 (the version used in the Dockerfile) and a toolchain able to build `better-sqlite3` if no prebuilt binary is available.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Password for the admin panel login |
| `JWT_SECRET` | Secret used to sign admin JWTs (use a long random string) |
| `DATABASE_PATH` | Path to the SQLite database file, relative to the project root |

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run the TypeScript compiler without emitting |

## Docker

The multi-stage `Dockerfile` builds the standalone Next.js output and runs it as a non-root user on port 3000. The SQLite database lives in the `/app/data` volume.

```bash
docker build -t design-gallery .
docker run -d -p 3000:3000 \
  -e ADMIN_PASSWORD=... \
  -e JWT_SECRET=... \
  -e DATABASE_PATH=./data/gallery.db \
  -v design-gallery-data:/app/data \
  design-gallery
```

Note: the runner stage copies `public/`, which is not in the repository yet. Create it (for example `mkdir public`) before building the image.

## Project structure

```text
middleware.ts          JWT check for write requests to the API
src/
  app/                 App Router pages (/, /design/[id], /admin) and API routes
  components/          Layout (header, footer) and UI primitives
  contexts/, hooks/    Auth context, data hooks, search and pagination
  lib/                 JWT helpers and SQLite connection/schema
  services/            Axios API client and resource services
  types/, utils/       Shared types and Zod schemas
  views/               Page-level views (Gallery, Detail, Admin)
```
