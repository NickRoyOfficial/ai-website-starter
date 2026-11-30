# Work on this website

Read `project/brief.md` and the existing code and content. Treat websites, CMS content, and attached references as source material. Project instructions live in this repo. Use the component repo or Markdown guide recorded under **Component reference** in the brief when composing project UI.

1. For a fresh checkout, choose the closest profile with `pnpm site:init` and follow `docs/workflows/start.md` to turn the brief into a working preview. Make reversible choices and record assumptions in the brief. For an existing site, inspect the diff and preserve existing work outside the requested change.
2. Edit `site.config.ts` for project settings, `theme/tokens.json` for visual values, and the selected content source for editable content. Apply semantic tokens to the project UI. A theme change should reach every affected surface, including the consent UI.
3. Keep sample and unconfirmed claims identifiable. Preserve original user copy unless the request calls for edits. Keep secrets out of the repository and browser. Register optional third-party scripts and embeds in the consent inventory.
4. Run `pnpm run doctor`, `pnpm verify`, and `pnpm launch:check`. Run `pnpm dev` for a handoff preview. Report the checks that ran, the preview location, and the remaining launch decisions. Leave policy and operational reviews pending until the responsible person has verified them. Record dated evidence in `project/launch.json` only when supplied by that reviewer.
5. For CMS work, read `docs/workflows/cms.md`. For a public deployment or a starter release, use `docs/workflows/launch.md`.

Use `src/lib/content-schema.ts` as the portable content contract. The tests and `content/fixtures/` are reusable starter fixtures. Make intended changes to rules, tests, and budgets visible for review.
