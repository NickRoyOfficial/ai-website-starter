# Launch a website or release the starter

## Website launch

1. Replace the demo content and confirm names, assets, destinations, and editorial claims. Set the real HTTPS origin and select `production` in `site.config.ts`. Check the indexing choices and migration redirects.
2. Reconcile policy copy with hosting, forms, optional scripts, embeds, retention, and actual destinations. Record who reviewed each policy in the content source. Use `policyExceptions` in `project/launch.json` for a documented scope decision. Mark the remaining manual reviews with evidence.
3. For live contact, set `contact.mode` to `worker` with the Turnstile site key authorized for the production hostname. Add `TURNSTILE_SECRET`, `RESEND_API_KEY`, `CONTACT_FROM`, and `CONTACT_TO` as Worker secrets. Verify your sender domain in Resend. The endpoint sends inquiry details to Resend for delivery. Document the information, destination, and retention in the site's privacy review.
4. Run `pnpm verify` and `pnpm launch:check`. Resolve failures before attaching the production domain. Review desktop and mobile usability, keyboard interaction, consent choices, and any site-specific accessibility needs. Automated results and review evidence are tracked separately.
5. Set the Worker name and custom domain in Cloudflare or Wrangler. Keep the public preview URLs disabled unless they have their own access control. From an authorized checkout, `pnpm run deploy` runs the launch checks and builds before running Wrangler. For a Git-connected Worker, use the same gated deploy command in Workers Builds.
6. Run `pnpm launch:check --live` after rollout. Check redirects, headers, sitemap and robots behavior, and contact delivery to the actual destination. Verify publishing with the chosen CMS and confirm any consent-suppressed requests using browser network tools.

## Recovery

Record the current working deployment before publishing. In Cloudflare, select the previous healthy deployment when rolling back. Check a representative route, status codes, and the form after rollout or rollback. For a CMS restore, take a fresh backup, restore to a separate database or dataset first, test preview and published records, then switch the website. Retain native asset backups alongside portable content exports.

## Public starter releases

For each advertised coding tool, try a clean checkout and a one-paragraph brief. Try a different brand, an incomplete brief, a second-session handoff, and a shared token revision. Record the agent and version, time to preview, interventions, and what the checks caught. Test the supported CMS deployments and a customized-site upgrade before promoting the template to 1.0. Ask a new adopter to follow the README without help. Use WCAG 2.2 AA to guide accessibility review and relevant OWASP ASVS controls for deployed forms and administration.
