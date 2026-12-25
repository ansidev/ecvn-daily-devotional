# ECVN Daily Devotionals

A static site for daily devotionals built with [Astro](https://astro.build), tooled with [Vite+](https://viteplus.dev), managed with [pnpm](https://pnpm.io), and deployed to [Cloudflare Pages](https://pages.cloudflare.com) through GitHub Actions.

## Requirements

- Node.js 24 (see `.github/workflows/ci.yml`)
- pnpm 12.25.1 (pinned via `packageManager`)

## Local development

```bash
pnpm install
git config core.hooksPath .githooks
pnpm dev        # http://localhost:4321
```

The pre-commit hook runs `pnpm check` and `pnpm check:astro`. `pnpm check` already includes formatting, lint, and TypeScript checks, so the separate `lint` and `format:check` scripts are not run again.

| Command             | Purpose                                                      |
| ------------------- | ------------------------------------------------------------ |
| `pnpm dev`          | Start the Astro dev server                                   |
| `pnpm build`        | Build the static site into `dist/`                           |
| `pnpm preview`      | Preview the production build locally                         |
| `pnpm sync`         | Generate Astro types (`.astro/`)                             |
| `pnpm check`        | Run `vp check` (Oxfmt, Oxlint, TypeScript type check)        |
| `pnpm check:astro`  | Run `astro check` for `.astro` files and content collections |
| `pnpm lint`         | Run Oxlint via Vite+                                         |
| `pnpm format`       | Format with Oxfmt via Vite+                                  |
| `pnpm format:check` | Verify formatting without writing                            |

Vite+ handles static checks and formatting; Astro keeps ownership of `dev` and `build`.

## Localization

UI strings live in `src/i18n/ui.ts` (`en` and `vi` dictionaries). Vietnamese is the default locale at `/`, and English is served under `/en/`; the header language switcher keeps the current page. Date formatting follows the active locale.

## Content

Devotionals are Markdown files in `src/content/devotionals/`, validated by the schema in `src/content.config.ts`:

```yaml
---
title: The Light That Darkness Cannot Overcome
date: 2026-12-24
scripture: John 1:1-5
summary: One-sentence summary shown in listings and metadata.
---
```

- Content source: <https://httlvn.org/>.
- `src/pages/index.astro` lists all devotionals, newest first, with the latest featured.
- `src/pages/devotionals/[...id].astro` renders each devotional at `/devotionals/<file-name>/`.
- The file name (without `.md`) becomes the URL slug and entry `id`.

## Deployment (Cloudflare Pages)

`.github/workflows/deploy.yml` builds the site and deploys `dist/` to the Cloudflare Pages project `ecvn-daily-devotional` on every push to `main` (and manual dispatch).

One-time setup:

1. Create the Cloudflare Pages project named `ecvn-daily-devotional` (Direct Upload).
2. Create a Cloudflare API token with the `Cloudflare Pages: Edit` permission.
3. Add repository secrets under **Settings → Secrets and variables → Actions**:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
4. Push to `main`, or run the **Deploy to Cloudflare Pages** workflow manually.

If you use a different Cloudflare Pages project name, set the `CLOUDFLARE_PAGES_PROJECT_NAME` repository variable (Settings → Secrets and variables → Actions → Variables). The workflow uses that value for both the deploy target and `SITE_BASE_URL`; for this project, the production URL is `https://ecvn-daily-devotional.pages.dev`.

## CI

`.github/workflows/ci.yml` runs on pushes to `main` and on pull requests: sets up Vite+ and Node.js 24, syncs Astro types, runs `vp check`, `astro check`, and `astro build`.
