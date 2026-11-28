import { sectionLinks, type Content } from "./content-schema.ts";
import type { ResolvedConfig } from "./config.ts";

export function productionIssues(config: ResolvedConfig, content: Content) {
  const issues: { location: string; message: string }[] = [];
  const domain = new URL(config.origin).hostname;
  if (!domain.includes(".") || /(?:^|\.)(?:example|test|invalid|localhost)$/.test(domain) ||
    /(?:^|\.)example\.(?:com|net|org)$/.test(domain) || /^127\./.test(domain)) {
    issues.push({ location: "site.config.ts > origin", message: "Set the real canonical HTTPS domain." });
  }
  if (content.settings.sample) issues.push({ location: "settings.sample", message: "Replace sample business details and review all copy before clearing the sample flag." });
  const placeholder = /\{\{[^}]+\}\}|lorem ipsum|(?:^|\s)TODO:/i;
  for (const page of content.pages) {
    const sectionCopy = page.sections.flatMap((section) => {
      if (section.kind === "cta") return [section.heading, section.body, section.action.label];
      if (section.kind === "cards") return [section.heading, ...section.items.flatMap((card) => [card.title, card.summary, card.link?.label])];
      return [section.heading, ...section.items.flatMap((item) => [item.question, item.answer])];
    });
    if (page.sample || [page.title, page.heading, page.summary, page.body, page.cta?.label, ...sectionCopy].some((part) => part && placeholder.test(part))) {
      issues.push({ location: page.path, message: "Replace sample content or unresolved placeholders." });
    }
  }
  for (const policy of content.policies) {
    if (policy.status === "reviewed" && placeholder.test(policy.body)) {
      issues.push({ location: "/" + policy.id + "/", message: "Resolve placeholders in the reviewed policy." });
    }
  }
  const images = [content.settings.logo, content.settings.shareImage, ...content.pages.map((page) => page.image)];
  for (const image of images) {
    if (image?.src.startsWith("http:")) issues.push({ location: image.src, message: "Use a local site asset or a public HTTPS media URL in production." });
  }
  const draftPaths = new Set(content.policies.filter((policy) => policy.status === "draft").map((policy) => "/" + policy.id + "/"));
  const pageLinks = content.pages.flatMap((page) => [...(page.cta ? [page.cta] : []), ...page.sections.flatMap(sectionLinks)]);
  for (const link of [...content.settings.nav, ...pageLinks, ...content.redirects.map(({ to }) => ({ path: to }))]) {
    if (draftPaths.has(link.path)) issues.push({ location: link.path, message: "A public link points to a draft policy." });
  }
  if (config.contact.mode === "preview") issues.push({ location: "site.config.ts > contact.mode", message: "Select Worker delivery or turn off the form." });
  if (config.contact.mode === "worker" && !content.pages.some((page) => page.kind === "contact")) {
    issues.push({ location: "pages", message: "Add a contact page or turn off Worker delivery." });
  }
  if (config.privacy.mode === "opt-in" && config.privacy.integrations.length) {
    for (const id of ["privacy", "cookies"]) {
      if (!content.policies.some((policy) => policy.id === id && policy.status === "reviewed")) {
        issues.push({ location: "/" + id + "/", message: "Review the notice against the enabled optional integrations." });
      }
    }
  }
  return issues;
}
