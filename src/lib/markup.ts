import { marked } from "marked";
import sanitize from "sanitize-html";

export function renderMarkdown(markdown: string) {
  return sanitize(marked.parse(markdown, { async: false }), {
    allowedTags: ["p", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "strong", "em", "a", "code", "pre", "blockquote", "hr", "br", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "title"], th: ["scope"] },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    nonTextTags: ["script", "style", "textarea", "option", "noscript"],
    transformTags: { h1: "h2" },
  });
}

export function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

export function jsonForHtml(value: unknown) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
