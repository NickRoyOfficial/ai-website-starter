# Start or revise a site

1. Read the request, assets, and current checkout. Use the initial brief for a new project and record confirmed details in `project/brief.md`. Keep decisions you made on behalf of the owner visible.
2. Set project-level options in `site.config.ts`. Keep `mode` at `preview` while replacing sample data. Run `pnpm run doctor` and `pnpm dev`. Local content runs without external accounts.
3. Set the visual direction in `theme/tokens.json`. Add a theme entry for the client, then select it in the config. Keep the fixture themes for regression checks. Use palette aliases for color roles, semantic variables for component styling, and the shared breakpoint names for media rules. `tokens.generated.css` is generated at startup and build time.
4. Build the page composition in Astro. Put editable copy into the content source. Use stable IDs and canonical trailing-slash paths. Update nav, internal links, and redirects together when changing URLs. Markdown is sanitized and supports ordinary text, links, and tables. Use typed image fields for hero and list images.
5. Use the contact preview or a verified email link while the owner configures delivery. Register optional script or iframe providers in `privacy.integrations` before use. The `ConsentEmbed.astro` component renders a registered embed and exposes preferences. Increment the consent revision when the optional services or purposes materially change.
6. Run `pnpm verify` and `pnpm launch:check`. Include the local preview URL, what was verified, important assumptions, and launch blockers in the handoff.

The site guide shows actual CSS values and renders the same consent component used on public pages. To inspect the second fixture, set `SITE_FIXTURE=editorial` before `pnpm dev`. PowerShell uses `$env:SITE_FIXTURE = "editorial"`. Remove the fixture variable when returning to your own content.

Preserve work unrelated to a requested revision. Review the important page widths and states after changing a shared token. Keep staging sites access-controlled when they include private material.
