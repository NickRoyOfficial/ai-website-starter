import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import postcss from "postcss";
import valueParser from "postcss-value-parser";
import { renderTokenCss, theme, tokenFile, tokenNames } from "./theme.ts";
import { site } from "../src/lib/site.ts";

const governed = /^(?:color|accent-color|caret-color|background(?:-.+)?|font(?:-.+)?|line-height|letter-spacing|text-decoration(?:-.+)?|text-shadow|margin(?:-.+)?|padding(?:-.+)?|(?:row-|column-)?gap|(?:min-|max-)?(?:width|height|inline-size|block-size)|inset(?:-.+)?|top|right|bottom|left|border(?:-.+)?|outline(?:-.+)?|box-shadow|fill|stroke(?:-.+)?|opacity|filter|backdrop-filter|clip-path|z-index|transform|transition(?:-.+)?|animation(?:-.+)?|grid(?:-.+)?|flex-basis)$/i;
const colorProperty = /(?:color|background|shadow|fill|stroke|border|outline)/i;
const colorKeywords = new Set(["collapse", "separate", "transparent", "currentcolor", "inherit", "initial", "unset", "revert", "revert-layer", "none", "solid", "dashed", "dotted", "double", "hidden", "inset", "outset", "center", "no-repeat", "repeat", "cover", "contain"]);
const project = fileURLToPath(new URL("../", import.meta.url));
const failures: string[] = [];

async function filesIn(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths = await Promise.all(entries.map((entry) => {
    const filename = path.join(directory, entry.name);
    return entry.isDirectory() ? filesIn(filename) : [filename];
  }));
  return paths.flat();
}

for (const file of await filesIn(path.join(project, "src"))) {
  if (file === tokenFile || !/\.(css|astro|html|tsx|jsx|ts|js)$/.test(file)) continue;
  const relative = path.relative(project, file);
  const content = await readFile(file, "utf8");
  const report = (message: string) => failures.push(relative + " " + message);
  if (/(?:^|\s)style\s*=\s*(?:"|'|\{)|\bstyle\s*:\s*\{|class(?::list)?\s*=\s*["'][^"']*\w-\[|\.style\.(?:setProperty|cssText)\b|\.style(?:\.[a-zA-Z-]+|\[[^\]]+\])\s*=|\.setAttribute\(\s*["']style["']/m.test(content)) {
    report("uses inline or arbitrary styling. Use a stylesheet and tokens.");
  }
  const styles = file.endsWith(".css") ? [content] : [...content.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi)].map((entry) => entry[1]);
  for (const css of styles) {
    const stylesheet = postcss.parse(css, { from: relative });
    stylesheet.walkAtRules("media", (rule) => {
      const breakpoint = /^\(--([a-z0-9-]+)\)$/.exec(rule.params)?.[1];
      if (breakpoint && !Object.hasOwn(theme.breakpoints, breakpoint)) {
        report("uses unknown breakpoint " + rule.params);
      } else if (!breakpoint && /\d(?:px|rem|em|vw|vh)/i.test(rule.params)) {
        report("uses raw breakpoint " + rule.params);
      }
    });
    stylesheet.walkDecls((declaration) => {
      const { prop, value } = declaration;
      const target = prop.toLowerCase();
      if (target.startsWith("--")) {
        report("defines " + prop + " outside the theme.");
        return;
      }
      const raw = governed.test(target);
      valueParser(value).walk((node) => {
        if (node.type === "function" && node.value.toLowerCase() === "var") {
          const reference = node.nodes[0];
          if (reference?.type !== "word" || !reference.value.startsWith("--") || !tokenNames.has(reference.value.slice(2)) || node.nodes.length !== 1) {
            report(prop + " uses an unknown token or a fallback: " + value);
          }
          return false;
        }
        if (!raw) return;
        if (node.type === "function" && /^(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix|url|(?:repeating-)?(?:linear|radial|conic)-gradient)$/i.test(node.value)) {
          report(prop + " uses a raw color, asset, or gradient: " + value);
          return false;
        }
        if (node.type === "string" && target.startsWith("font")) report(prop + " uses a raw font: " + value);
        if (node.type !== "word") return;
        const word = node.value.toLowerCase();
        if (word === "0") return;
        const unit = valueParser.unit(word);
        const structuralUnit = unit && /^(?:%|fr|s?v[whib]|lv[whib]|dv[whib]|cqw|cqh|cqi|cqb)$/.test(unit.unit);
        const repeatCount = target.startsWith("grid") && /^\d+$/.test(word);
        if ((unit && !structuralUnit && !repeatCount) || word.startsWith("#") ||
          (colorProperty.test(target) && !unit && !colorKeywords.has(word)) ||
          (/^(?:font(?:-size|-family|-weight)?|line-height|letter-spacing)$/.test(target) && !["inherit", "initial", "unset", "revert"].includes(word))) {
          report(prop + " uses a raw design value: " + value);
        }
      });
    });
  }
}

renderTokenCss();
if (!Object.hasOwn(theme.themes, site.design.theme)) failures.push("site.config.ts references an unknown theme.");
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Design token checks passed.");
}
