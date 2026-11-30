import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { designTokenRoles } from "@nickroyofficial/starter-checks/styles";

const key = z.string().regex(/^[a-z][a-z0-9-]*$/);
const definitions = z.record(key, z.string().min(1).refine((value) =>
  /^\{[a-z][a-z0-9-]*\}$/.test(value) || !/[{};\r\n@]/.test(value)));
const themeSchema = z.object({
  palette: definitions,
  base: definitions,
  dark: definitions,
  roles: z.record(key, z.enum(designTokenRoles)).optional(),
  breakpoints: z.record(key, z.string().regex(/^\(width\s*(?:<=|>=)\s*\d+(?:\.\d+)?(?:rem|px)\)$/)),
  themes: z.record(key, z.object({ label: z.string().min(1), light: definitions, dark: definitions })),
});

export const theme = themeSchema.parse(JSON.parse(readFileSync("theme/tokens.json", "utf8")));
export const tokenNames = new Set(Object.keys(theme.base));
for (const name of Object.keys(theme.roles ?? {})) {
  if (!tokenNames.has(name)) throw new Error("Role registered for unknown token: " + name);
}
export const tokenFile = resolve("src/styles/tokens.generated.css");

function rules(selector: string, values: Record<string, string>) {
  return selector + " {\n" + Object.entries(values).map(([name, value]) =>
    "  --" + name + ": " + value + ";").join("\n") + "\n}\n";
}

function resolveValues(values: Record<string, string>) {
  for (const name of Object.keys(values)) {
    if (!tokenNames.has(name)) throw new Error("Unregistered token: " + name);
  }
  const resolved = Object.fromEntries(Object.entries(values).map(([name, value]) => {
    const alias = /^\{(.+)\}$/.exec(value)?.[1];
    if (!alias) return [name, value];
    if (!Object.hasOwn(theme.palette, alias)) throw new Error("Unknown palette alias: " + alias);
    return [name, theme.palette[alias]];
  }));
  function checkReferences(name: string, chain: string[]): void {
    if (chain.includes(name)) throw new Error("Circular token reference: " + [...chain, name].join(" -> "));
    for (const match of resolved[name].matchAll(/var\(\s*--([a-z0-9-]+)/g)) {
      if (!Object.hasOwn(resolved, match[1])) throw new Error("Unknown token reference: " + match[1]);
      checkReferences(match[1], [...chain, name]);
    }
  }
  for (const name of Object.keys(resolved)) checkReferences(name, []);
  return resolved;
}

export function renderTokenCss() {
  return "/* Generated from theme/tokens.json. */\n" + Object.entries(theme.themes).map(([name, variant]) => {
    const root = ':root[data-brand="' + name + '"]';
    const light = resolveValues({ ...theme.base, ...variant.light });
    const dark = resolveValues({ ...theme.base, ...variant.light, ...theme.dark, ...variant.dark });
    return rules(root, light) + rules(root + '[data-color-mode="dark"]', dark) +
      "@media (prefers-color-scheme: dark) {\n" + rules(root + ':not([data-color-mode="light"])', dark) + "}\n";
  }).join("");
}

export function writeTokenCss() {
  const css = renderTokenCss();
  if (existsSync(tokenFile) && readFileSync(tokenFile, "utf8") === css) return;
  const temporary = tokenFile + "." + randomUUID() + ".tmp";
  writeFileSync(temporary, css, "utf8");
  renameSync(temporary, tokenFile);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) writeTokenCss();
