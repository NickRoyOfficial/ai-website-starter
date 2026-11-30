# Launch a website or release the starter

## Website launch

1. Replace demo copy, images, destinations, and claims. Set the real HTTPS origin and select `production` in `site.config.ts`. Check indexing and redirects.
2. Review policies and consent against the services actually enabled. Record policy reviews in the content source. Record manual launch reviews and any policy scope decisions in `project/launch.json`.
3. For the Worker contact form, configure the Turnstile site key and `TURNSTILE_SECRET`, `RESEND_API_KEY`, `CONTACT_FROM`, and `CONTACT_TO` on the Worker. Verify the sender in Resend and confirm an actual delivery in staging. Record the delivery result and document how inquiry details are handled.
4. Run `pnpm exec playwright install chromium` on a new machine, then run `pnpm verify` and `pnpm launch:check`. Resolve blockers before attaching the production domain. `pnpm run deploy` checks the project and built site before deploying through Wrangler.
5. After rollout, confirm production contact delivery, redirects, and any CMS publishing or consent changes. Add the production form result as `liveFormDelivery` when the form is enabled. Run `pnpm launch:check --live` to probe the homepage, robots file, sitemap, and missing-route response.

## Review records

Leave a review at `null` until the person responsible for it has checked it. Copy the evidence into the record or reference a private ticket or test log without exposing secrets or visitor details. The launch report identifies automated passes and recorded human reviews. The JSON report includes the source and whether each result blocks the release.

A completed staging form review has this shape.

```json
{
  "reviewer": "Project owner",
  "date": "2026-11-29",
  "evidence": "Submitted the staging form and confirmed the test message reached the project inbox."
}
```

Use the same fields in `policyExceptions` when the site owner has confirmed a specific policy is outside the project’s scope. Record the reason in `evidence`. Revisit affected records when changing providers, consent, content, or launch settings.

## Recovery

Record the current working deployment before publishing. To roll back, restore the previous deployment and check a representative route, error status, and form. For a CMS restore, restore to a separate database or dataset first and check preview and published records before switching the site.

## Starter releases

Run the same brief on a clean checkout and on the workflow a new adopter already uses. Record the agent and version, time to preview and handoff, manual fixes, and launch issues caught. Include a second project or team member to test whether the workflow carries over. Test live CMS, contact delivery, and an upgrade using actual staging accounts before claiming production coverage for those integrations.
