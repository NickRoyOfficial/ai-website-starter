import type { ResolvedConfig } from "../src/lib/config.ts";

export function staticHeaders(site: ResolvedConfig) {
  const optional = site.privacy.integrations;
  const turnstile = site.mode === "production" && site.contact.mode === "worker" ? ["https://challenges.cloudflare.com"] : [];
  const origins = (kind: "embed" | "script") => optional.filter((entry) => entry.kind === kind).map((entry) => new URL(entry.url).origin);
  const join = (values: string[]) => [...new Set(values)].join(" ");
  const csp = [
    "default-src 'self'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "form-action 'self'",
    "script-src " + join(["'self'", ...turnstile, ...origins("script")]),
    "connect-src " + join(["'self'", ...optional.flatMap((entry) => entry.networkOrigins)]),
    "frame-src " + (join([...turnstile, ...origins("embed")]) || "'none'"),
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' https:" + (site.mode === "preview" ? " http://localhost:* http://127.0.0.1:*" : ""),
  ].join("; ");
  return [
    "/*", "  Content-Security-Policy: " + csp, "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin-when-cross-origin", "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
    ...(site.mode === "production" ? ["  Strict-Transport-Security: max-age=31536000"] : ["  X-Robots-Tag: noindex"]),
    "/_astro/*", "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n");
}
