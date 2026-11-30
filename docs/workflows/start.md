# Start or revise a site

## Pick a profile

| Profile | Starting point |
|---|---|
| `studio` | Services, work, a journal, and quote requests |
| `portfolio` | Selected work, case studies, and project inquiries |
| `editorial` | Article archive, author fields, search, and RSS |

Run the initializer after installing dependencies in a fresh checkout. With a project name, it creates a clean starting site and records the goal in your brief. The example projects remain available for reference.

```sh
pnpm site:init --profile portfolio --name "Your Studio" --goal "Collect project inquiries" --dry-run
pnpm site:init --profile portfolio --name "Your Studio" --goal "Collect project inquiries"
pnpm dev
```

Use `--description` to show approved introductory copy on the homepage. Use `--origin https://your-domain.example` to set an HTTPS origin while keeping the site in preview mode. Pass `--component-reference` with the repo URL or Markdown path to record the project’s UI source in `project/brief.md`. Setup preserves project edits and can be rerun with the same inputs. To revise an existing project, edit its brief, configuration, and content directly.

## Customize the site

1. Read the request, assets, and current checkout. Record confirmed details in `project/brief.md` and keep decisions you made on behalf of the owner visible.
2. Set project-level options in `site.config.ts`. Keep `mode` at `preview` while replacing sample data. Run `pnpm run doctor` and `pnpm dev`. Local content runs without external accounts.
3. Set the visual direction in `theme/tokens.json`. Add a theme entry for the client, then select it in the config. Keep the fixture themes for regression checks. Use palette aliases for colors, semantic variables for styling, and the shared breakpoint names for media rules. Token names communicate their roles. For example, `type-hero` sets a font size and `space-7` sets spacing. Declare a role in the optional `roles` map if your project uses its own token names. `tokens.generated.css` is generated at startup and build time.
4. Build the page composition in Astro using the component reference in the brief. Put editable copy and media in the content source. Use stable IDs and canonical trailing-slash paths. Update nav, internal links, and redirects together when changing URLs. Markdown is sanitized and supports ordinary text, links, and tables. Use typed image fields for hero and list images.
5. Use the contact preview or a verified email link while the owner configures delivery. Register optional script or iframe providers in `privacy.integrations` before use. Add a `data-consent-embed` mount with the registered integration ID where an optional embed belongs. Use `data-privacy-open` on a control to open cookie preferences. Increment the consent revision when the optional services or purposes materially change.
6. Run `pnpm verify` and `pnpm launch:check`. Include the local preview URL, what was verified, important assumptions, and launch blockers in the handoff.

The live style guide shows actual CSS values and consent states. Preview an example without editing your project with `pnpm dev --example portfolio`. The other examples are `studio` and `editorial`. Stop the example server and run `pnpm dev` to return to your project.

Starter pages are marked as samples. Replace the copy and assets for each page before clearing its `sample` flag.

Preserve work unrelated to a requested revision. Review the important page widths and states after changing a shared token. Keep staging sites access-controlled when they include private material.
