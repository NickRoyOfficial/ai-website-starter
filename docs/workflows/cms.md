# Content providers

Public pages render a validated snapshot of published content. The snapshot is exported as portable JSON with stable IDs, URLs, Markdown copy, policy records, and image URLs. Use `pnpm content:export path/to/export.json` to write a new file. Back up native media and version history separately before migration.

| Content source | Choose it when |
|---|---|
| Local Git content | You and your agent can edit content in the repo. Setup needs no external accounts. |
| Sanity | A client needs a hosted editorial workspace and you want Sanity to manage the dataset. |
| Self-hosted Payload | You can operate the admin app, database, and asset backups yourself. |

## Local Git content

Set `content.provider` to `local` and choose a JSON file relative to `content/`. Edit the JSON file directly. Page body fields accept Markdown. Keep images in `public/` or use approved HTTPS image URLs. Local content is a complete starting point for a site you maintain in Git.

## Sanity

1. Install the separate Studio in `cms/sanity` with `pnpm install --frozen-lockfile`. Create or select a Sanity project and dataset. Set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET` in that app's `.env`.
2. From `cms/sanity`, run `node seed.ts ../../content/site.json starter.ndjson` to prepare an import. Use an empty development dataset for the first import, then run `pnpm exec sanity dataset import starter.ndjson production` with your chosen dataset name. The ID for Site settings is `site-settings`.
3. Start the Studio with `pnpm dev`. Configure the Studio's allowed web origins in Sanity. Update the website selector to `sanity` and set the website's `SANITY_PROJECT_ID` and `SANITY_DATASET`. Supply `SANITY_READ_TOKEN` for private datasets or local draft preview.
4. Use the regular Astro build for a published snapshot. For a local draft preview, set `CMS_DRAFTS=1` on a preview-mode website and run `pnpm dev`. Keep the token in the website's local environment. The preview server binds to loopback.
5. To rebuild after CMS changes, create a branch-scoped Workers Builds Deploy Hook. Put the private hook URL into a Sanity webhook for create, update, and delete operations on `siteSettings`, `websitePage`, `sitePolicy`, and `siteRedirect`. Use a published-document perspective and exclude draft or release-only events. Test an edit and a deletion in staging.

## Self-hosted Payload

1. From `cms/payload`, run `pnpm install --frozen-lockfile`. Set a random `PAYLOAD_SECRET` of at least 32 characters and `PAYLOAD_DATABASE_URL=file:./payload.sqlite` for local work.
2. Run `pnpm seed` against an empty database to import the demo, or `pnpm seed /path/to/export.json` for approved content. The seed adds missing records and preserves existing entries. Run `pnpm dev` and create the first administrator through `http://127.0.0.1:3001/admin`. Initialize the first admin on a private origin before the CMS becomes publicly reachable.
3. Project editors can save drafts. A publisher or administrator handles publishing, redirects, and settings. Give the website an editor API key only for local draft preview. The normal website build reads published pages and policy records even when it has an editor key. Keep credentials in the environment and back up the database and `data/media`. Treat files uploaded to the public media library as publishable assets. Use a private staging CMS for confidential work.
4. In the website, set `content.provider` to `payload` and `PAYLOAD_URL` to the CMS origin. For draft preview in the Astro dev server, set `CMS_DRAFTS=1` and `PAYLOAD_API_KEY` from a Payload user allowed to read drafts. Set `PAYLOAD_PREVIEW_ORIGIN` in the CMS to the local Astro origin to open saved drafts from the admin.
5. On your CMS host, run `pnpm build`, then `pnpm migrate` with the production database settings, then `pnpm start`. Use TLS and a persistent volume for SQLite and uploaded media. For a first live install, initialize users and import approved content through a protected connection. Set `PAYLOAD_DEPLOY_HOOK_URL` on the CMS server if you want publish changes to queue a Workers Builds deployment.

## Verify a provider change

1. Export published content with `pnpm content:export /path/to/before.json`. Keep a separate native backup of media and version history.
2. Seed the target in staging, then change the provider and credentials in the staging checkout.
3. Run `pnpm content:export --compare /path/to/before.json`. It reports changed, added, and missing records even if providers return them in different orders. Review intentional differences such as moved image URLs.
4. Run `pnpm verify`. In staging, check key pages and confirm a publish, an unpublish, and a rebuild. Keep the previous deployment and source backup available until the new provider passes the live checks.
