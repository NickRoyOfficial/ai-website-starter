# Upgrade a site built from the starter

## Update shared checks

Starting with 0.3.0, the design, built-output, and launch review checks are a versioned workspace package. Fresh copies use the bundled package. For sites that share a maintenance workflow, point each site at the same reviewed starter commit in a normal dependency update.

```sh
pnpm add -Dw "github:NickRoyOfficial/ai-website-starter#FULL_UPSTREAM_COMMIT_SHA&path:/packages/starter-checks"
pnpm verify
pnpm launch:check
```

Replace `FULL_UPSTREAM_COMMIT_SHA` with the full commit SHA of the reviewed upstream version. Commit `package.json` and `pnpm-lock.yaml` together. This dependency update can go through the same batch PR process you use for other dependencies. Revert the dependency update to restore the previous checker version.

## Update the foundation

The `starterVersion` in `site.config.ts` records the original starter version. Review upstream changes on a branch. Apply site runtime or content schema changes selectively, then run the suite and check canonical URLs and editing behavior before publishing. Keep the previous deployment and native CMS backups until the upgrade passes its live checks.

For a site based on 0.2.x, bring over the 0.3.0 check wrappers, workspace package, and dependency settings once to use package updates. Replace the old free-text reviews and policy exceptions in `project/launch.json` with [dated records](launch.md). Keep existing notes as review context.
