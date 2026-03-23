# Web Obsidian Blog

SpaceX/xAI-inspired cinematic blog plus an Obsidian-like private vault.

## What is implemented

- Next.js App Router web app with public + private routes
- Prisma + Postgres data model: `Note`, `Link`, `Tag`, `NoteTag`, `Revision`
- Obsidian-like `[[wiki-links]]` extraction and backlink graph updates
- Draft -> Preview -> Publish flow from `/vault/note/[id]`
- Vault view with tag filters and graph visualization
- Public reading pages with related content, backlinks, RSS, and sitemap
- Starter unit + integration/e2e test files

## Quick start

1. Install Node.js 20+
2. Install dependencies:

```bash
npm install
```

3. Copy env:

```bash
cp .env.example .env
```

4. Start Postgres (example Docker):

```bash
docker run --name web-obsidian-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=web_obsidian_blog -p 5432:5432 -d postgres:16
```

5. Generate Prisma client and migrate:

```bash
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run prisma:seed
```

6. Run dev server:

```bash
npm run dev
```

Open:
- Public home: `http://localhost:3000`
- Vault: `http://localhost:3000/vault`

## Private API auth

Private endpoints require header `x-admin-token` equal to `ADMIN_TOKEN` in `.env`.

## Suggested next upgrades

- Replace upload stub with S3/R2 signed upload flow
- Add NextAuth single-owner session support for UI-level protection
- Add command palette and richer slash command blocks
- Add true full-text search ranking and saved collections