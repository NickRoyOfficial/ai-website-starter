# AI website starter

**Get from a brief to a working website preview faster.**

Give your coding agent a ready-to-run Astro and TypeScript site with a live style guide, flexible CMS options, and launch checks built in. A local preview runs without API keys.

## ✨ What you get

- **Start with the right layout.** Pick a service site, a portfolio with case studies, or an editorial site with an article archive. Each comes with sample pages and a distinct theme.
- **Keep the whole site on brand.** Shared tokens control color, typography, spacing, and motion. The live style guide shows token values and interface states, and CI catches unapproved style values.
- **Choose how you manage content.** Start with Markdown and JSON, connect Sanity, or host your own Payload CMS. The same content model works with all three.
- **Cover the launch essentials.** Get SEO metadata, sitemaps, redirects, optional `llms.txt`, privacy and terms templates, cookie preferences, and an optional live contact form.
- **Catch problems before publishing.** Check links, content, accessibility, and performance budgets. See what still needs review in the launch report.

## 🚀 Build with your AI

Give Codex or Claude Code this repo, your brief, and any brand assets. Include your component repo or Markdown guide in the brief.

> Follow `AGENTS.md`. Build a site for [business] with [main goal] as the primary action. Use the supplied brand assets. Open a working preview, run the checks, and report any launch blockers.

## 💻 Run locally

Use the pinned Node and pnpm versions in `.node-version` and `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://127.0.0.1:4321/` for the site or `/style-guide/` for the design system. To start a new portfolio, run `pnpm site:init --profile portfolio --name "Your Studio"` before starting the preview. The other profiles are `studio` and `editorial`. Add `--component-reference` to record the repo URL or Markdown path you want the agent to use. Install Chromium with `pnpm exec playwright install chromium`, then run `pnpm verify`. For a launch report, run `pnpm launch:check`.

## 📚 Guides

- [Start and customize a site](docs/workflows/start.md)
- [Connect or migrate a CMS](docs/workflows/cms.md)
- [Launch and verify a release](docs/workflows/launch.md)
- [Upgrade an existing site](docs/workflows/upgrade.md)

[MIT license](LICENSE) · [Demo asset notes](docs/assets.md)
