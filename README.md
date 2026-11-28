# AI website starter

A working Astro and TypeScript website that you can give to a coding agent with a short brief. It includes shared design tokens, portable content, site discovery files, privacy controls, and a launch report.

## Start with an AI

Open a new project from this repository and give the agent access to the checkout. Use a prompt like this.

> Follow AGENTS.md. Build a website for a timber-frame studio in Maine. The primary action is requesting a quote. Use my attached logo and references. Get it to a working preview, run the repo checks, and report the remaining launch details.

The agent can work locally with sample content while you gather approved copy, domain details, and integration credentials.

## Run it yourself

Use the Node version in `.node-version` and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm run doctor
pnpm dev
```

Open `http://127.0.0.1:4321/` for the sample site and `/style-guide/` for the live components. To run the browser suite, install Chromium with `pnpm exec playwright install chromium` before `pnpm verify`. Linux CI also installs the browser system dependencies.

| Edit | Where |
|---|---|
| Brief and decisions | `project/brief.md` |
| Domain, content provider, features, integrations | `site.config.ts` |
| Colors, typography, layout, motion, light and dark modes | `theme/tokens.json` |
| Local pages, navigation, media references, policies and redirects | `content/site.json` |
| Site layouts and components | `src/layouts/` and `src/components/` |
| Owner reviews and policy scope | `project/launch.json` |

## Included

- Typed home, page, service, project, listing, article, and contact templates. The opt-in modules cover local search, RSS, AI-readable `llms.txt`, and consent-managed scripts and embeds.
- A live style guide with tokens, component states, color modes, and the actual consent interface. CI rejects local overrides and raw values for governed styles.
- Local content with Markdown fields, a Sanity Studio and adapter, and a separate self-hosted Payload admin with SQLite. All three sources use the same frontend content contract.
- HTML and XML sitemaps, robots directives, canonical and social metadata, article structured data, favicons, redirects, and a branded 404.
- Editable privacy, terms, and cookie templates. Optional integrations start disabled and honor the preferences available to the browser.
- Preview-only form behavior by default. The optional Cloudflare Worker uses Turnstile, rate limiting, and Resend for live contact delivery.

## Support and verification

| Area | Starter path |
|---|---|
| Coding agents | Shared `AGENTS.md` entry point for Codex and a `CLAUDE.md` import for Claude Code. |
| Local content | Credential-free preview, portable JSON export, and static build. |
| Sanity | Separate Studio, hosted content adapter, local draft preview, and optional Workers Builds hook. |
| Payload | Separate Next.js admin, SQLite migrations, published API, local draft preview, and optional Workers Builds hook. |
| Hosting | Static output in `dist/`. Cloudflare Workers is the configured deployment target for redirects, headers, and live contact. |

`pnpm verify` checks tokens, types, content adapters, the static build, links, budgets, and representative browser flows. Browser tests cover your homepage and two independent branded fixtures. `pnpm launch:check --json` reports what blocks production and which reviews need an owner. Run `pnpm launch:check --live` after deployment.

- [Start a site](docs/workflows/start.md)
- [Connect or migrate a CMS](docs/workflows/cms.md)
- [Launch, recover, and verify a release](docs/workflows/launch.md)
- [Upgrade an existing site](docs/workflows/upgrade.md)

The code uses the [MIT license](LICENSE). The included example names, text, and icon are synthetic. See [asset notes](docs/assets.md).
