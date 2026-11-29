# Start or revise a site

## Pick a profile

| Profile | Starting point |
|---|---|
| `studio` | Services, work, a journal, and quote requests |
| `portfolio` | Selected work, case studies, and project inquiries |
| `editorial` | Article archive, author fields, search, and RSS |

Run the initializer after installing dependencies in a fresh checkout. It selects the layout and theme, copies editable starter content, and records your name and goal in the project brief.

```sh
pnpm site:init --profile portfolio --name "Your Studio" --goal "Collect project inquiries" --dry-run
pnpm site:init --profile portfolio --name "Your Studio" --goal "Collect project inquiries"
pnpm dev
```

Use `--origin https://your-domain.example` to set an HTTPS origin while keeping the site in preview mode. Pass `--component-reference` with the repo URL or Markdown path to record the project’s UI source in `project/brief.md`. Setup preserves project edits and can be rerun with the same inputs. To revise an existing project, edit its brief, configuration, and content directly.

## Customize the site

1. Read the request, assets, and current checkout. Record confirmed details in `project/brief.md` and keep decisions you made on behalf of the owner visible.
2. Set project-level options in `site.config.ts`. Keep `mode` at `preview` while replacing sample data. Run `pnpm run doctor` and `pnpm dev`. Local content runs without external accounts.
3. Set the visual direction in `theme/tokens.json`. Add a theme entry for the client, then select it in the config. Keep the fixture themes for regression checks. Use palette aliases for color roles, semantic variables for component styling, and the shared breakpoint names for media rules. `tokens.generated.css` is generated at startup and build time.
4. Build the page composition in Astro using the component reference in the brief. Put editable copy and media in the content source. Use stable IDs and canonical trailing-slash paths. Update nav, internal links, and redirects together when changing URLs. Markdown is sanitized and supports ordinary text, links, and tables. Use typed image fields for hero and list images.
5. Use the contact preview or a verified email link while the owner configures delivery. Register optional script or iframe providers in `privacy.integrations` before use. Add a `data-consent-embed` mount with the registered integration ID where an optional embed belongs. Use `data-privacy-open` on a control to open cookie preferences. Increment the consent revision when the optional services or purposes materially change.
6. Run `pnpm verify` and `pnpm launch:check`. Include the local preview URL, what was verified, important assumptions, and launch blockers in the handoff.

The live style guide shows actual CSS values and consent states. Preview another profile without editing the project by setting `SITE_FIXTURE` to `studio`, `portfolio`, or `editorial` before `pnpm dev`. PowerShell uses `$env:SITE_FIXTURE = "portfolio"`. Clear the variable when returning to your own content.

Starter pages are marked as samples. Replace the copy and assets for each page before clearing its `sample` flag.

Preserve work unrelated to a requested revision. Review the important page widths and states after changing a shared token. Keep staging sites access-controlled when they include private material.
