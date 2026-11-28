# Upgrade a site built from the starter

The `starterVersion` field in `site.config.ts` records the starting release. Review the release notes and compare your checkout with the new starter. Apply changes on an upgrade branch and keep a backup of both the current deployment and content before applying schema migrations.

The site config, brief, theme, project page compositions, local content, and assets belong to the adopter. In 0.2.0, existing pages can omit `sections` and keep rendering as before. Run the new Payload migration before editing sections in an upgraded Payload project. Merge new fields and shared components into them selectively. Foundation updates belong in the runtime, adapters, and verification code. Test fixtures and expected validation behavior should change only for an intentional upgrade.

Run the old site checks first. After migration, run `pnpm verify` and compare the URLs, theme, navigation, and CMS publishing behavior on the upgrade branch. Recheck the launch report before deploying. Keep the old deployment and database backup until the upgraded site passes the live checks.
