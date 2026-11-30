# AI website starter

**Ship custom Astro sites with AI and use the same launch checks on every client project.**

Give Codex or Claude Code your brief, brand rules, and component reference. Start with a working local preview, keep design decisions in one place, and hand off a launch report that shows what passed and what still needs review.

## ✨ What you get

- **Brand rules in code.** A live style guide, shared tokens, and checks that catch raw values and tokens used in the wrong role.
- **Content you can move.** Edit local content in Git. Add Sanity or self-hosted Payload when a client needs an editor.
- **Launch essentials wired in.** SEO metadata, sitemaps, redirects, optional `llms.txt`, policy templates, consent controls, and an optional contact form.
- **A repeatable handoff.** Check links, preview indexing, accessibility, and asset budgets. Record owner reviews separately from automated results.

## 🚀 Start a project

Use the Node version in `.node-version` and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm site:init --profile studio --name "Your Business" --goal "Collect project inquiries"
pnpm dev
```

Choose `studio`, `portfolio`, or `editorial`. Preview the site at `http://127.0.0.1:4321/` and its tokens at `/style-guide/`. Local content needs no CMS account or API keys.

> Read `AGENTS.md` and the project brief. Build the site around [goal], using my brand guide and [component repo or Markdown path]. Show me the preview, run the checks, and list any launch blockers.

## 👀 See it in use

[Open the live gallery](https://nickroyofficial.github.io/ai-website-starter/) to explore Rook Studio and Field Notes. [See the source examples and launch reports](docs/examples/README.md).

[Start and customize](docs/workflows/start.md) · [Connect a CMS](docs/workflows/cms.md) · [Verify a launch](docs/workflows/launch.md) · [Upgrade shared checks](docs/workflows/upgrade.md) · [MIT license](LICENSE)
