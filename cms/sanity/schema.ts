import { defineArrayMember, defineField, defineType } from "sanity";

const path = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*$/;
const link = () => [
  defineField({ name: "label", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "path", type: "string", validation: (rule) => rule.required().regex(path) }),
];
const kinds = ["home", "page", "contact", "listing", "service", "work", "article"];
const markdown = defineField({ name: "body", title: "Body (Markdown)", type: "text", rows: 13 });
const image = (name: string) => defineField({ name, type: "siteImage" });
const sectionHeading = defineField({ name: "heading", type: "string", validation: (rule) => rule.required() });
const sections = defineField({
  name: "sections", title: "Page sections", type: "array",
  of: [
    defineArrayMember({
      name: "cards", title: "Cards", type: "object",
      fields: [
        sectionHeading,
        defineField({
          name: "items", type: "array", validation: (rule) => rule.required().min(1),
          of: [defineArrayMember({ type: "object", fields: [
            defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "summary", type: "text", validation: (rule) => rule.required() }),
            defineField({ name: "link", type: "object", fields: link() }),
          ] })],
        }),
      ],
    }),
    defineArrayMember({
      name: "faq", title: "FAQ", type: "object",
      fields: [
        sectionHeading,
        defineField({
          name: "items", type: "array", validation: (rule) => rule.required().min(1),
          of: [defineArrayMember({ type: "object", fields: [
            defineField({ name: "question", type: "string", validation: (rule) => rule.required() }),
            defineField({ name: "answer", title: "Answer (Markdown)", type: "text", validation: (rule) => rule.required() }),
          ] })],
        }),
      ],
    }),
    defineArrayMember({
      name: "cta", title: "Call to action", type: "object",
      fields: [sectionHeading, markdown, defineField({ name: "action", type: "object", fields: link(), validation: (rule) => rule.required() })],
    }),
  ],
});

export const schemaTypes = [
  defineType({
    name: "siteImage", title: "Image", type: "object",
    fields: [
      defineField({ name: "upload", type: "image" }),
      defineField({ name: "src", title: "URL or public asset path", type: "string" }),
      defineField({ name: "alt", type: "string", validation: (rule) => rule.required() }),
      defineField({ name: "width", title: "Width (external image)", type: "number", validation: (rule) => rule.integer().positive() }),
      defineField({ name: "height", title: "Height (external image)", type: "number", validation: (rule) => rule.integer().positive() }),
    ],
  }),
  defineType({
    name: "siteSettings", title: "Site settings", type: "document",
    fields: [
      defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
      defineField({ name: "description", type: "text", validation: (rule) => rule.required() }),
      defineField({ name: "contactEmail", type: "email" }),
      image("logo"), image("shareImage"),
      defineField({ name: "businessType", type: "string", options: { list: ["Organization", "LocalBusiness"] } }),
      defineField({ name: "sample", type: "boolean", initialValue: false }),
      defineField({ name: "nav", title: "Main navigation", type: "array", of: [defineArrayMember({ type: "object", fields: link() })], initialValue: [] }),
    ],
  }),
  defineType({
    name: "websitePage", title: "Website page", type: "document",
    fields: [
      defineField({ name: "portableId", type: "string", validation: (rule) => rule.required().regex(/^[a-z0-9][a-z0-9-]*$/) }),
      defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
      defineField({ name: "heading", type: "string" }),
      defineField({ name: "summary", type: "text", validation: (rule) => rule.required() }),
      defineField({ name: "path", type: "string", validation: (rule) => rule.required().regex(path) }),
      defineField({ name: "kind", type: "string", options: { list: kinds }, validation: (rule) => rule.required() }),
      defineField({ name: "collection", type: "string", options: { list: ["service", "work", "article"] } }),
      markdown, image("image"), sections,
      defineField({ name: "cta", title: "Call to action", type: "object", fields: link() }),
      defineField({ name: "publishedAt", type: "date" }),
      defineField({ name: "updatedAt", type: "date" }),
      defineField({ name: "author", type: "string" }),
      defineField({ name: "index", title: "Allow indexing", type: "boolean", initialValue: true }),
      defineField({ name: "sample", type: "boolean", initialValue: false }),
    ],
  }),
  defineType({
    name: "sitePolicy", title: "Site policy", type: "document",
    fields: [
      defineField({ name: "policyId", type: "string", options: { list: ["privacy", "terms", "cookies"] }, validation: (rule) => rule.required() }),
      defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
      markdown,
      defineField({ name: "status", type: "string", options: { list: ["draft", "reviewed"] }, initialValue: "draft", validation: (rule) => rule.required() }),
      defineField({ name: "effectiveDate", type: "date" }),
      defineField({ name: "reviewedBy", type: "string" }),
    ],
  }),
  defineType({
    name: "siteRedirect", title: "Redirect", type: "document",
    fields: [
      defineField({ name: "from", type: "string", validation: (rule) => rule.required().regex(path) }),
      defineField({ name: "to", type: "string", validation: (rule) => rule.required().regex(path) }),
      defineField({ name: "status", type: "number", options: { list: [301, 308] }, initialValue: 301 }),
    ],
  }),
];
