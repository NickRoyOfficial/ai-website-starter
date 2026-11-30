import postcss from "postcss";
import valueParser from "postcss-value-parser";

const governed = /^(?:color|accent-color|caret-color|background(?:-.+)?|font(?:-.+)?|line-height|letter-spacing|text-decoration(?:-.+)?|text-underline-offset|text-shadow|margin(?:-.+)?|padding(?:-.+)?|(?:row-|column-)?gap|(?:min-|max-)?(?:width|height|inline-size|block-size)|inset(?:-.+)?|top|right|bottom|left|border(?:-.+)?|outline(?:-.+)?|box-shadow|fill|stroke(?:-.+)?|opacity|filter|backdrop-filter|clip-path|z-index|transform|transition(?:-.+)?|animation(?:-.+)?|grid(?:-.+)?|flex-basis)$/;
const colorProperty = /(?:color|background|shadow|fill|stroke|border|outline)/;
const colorKeywords = new Set(["collapse", "separate", "transparent", "currentcolor", "inherit", "initial", "unset", "revert", "revert-layer", "none", "solid", "dashed", "dotted", "double", "hidden", "inset", "outset", "center", "no-repeat", "repeat", "cover", "contain"]);
const inlineStyles = /(?:^|\s)style\s*=\s*(?:"|'|\{)|\bstyle\s*:\s*\{|class(?::list)?\s*=\s*["'][^"']*\w-\[|\.style\.(?:setProperty|cssText)\b|\.style(?:\.[a-zA-Z-]+|\[[^\]]+\])\s*=|\.setAttribute\(\s*["']style["']/m;

const tokenRoles = {
  color: /^color-/,
  paint: /^(?:asset|gradient|paint)-/,
  family: /^font-/,
  type: /^type-/,
  weight: /^weight-/,
  line: /^line-/,
  tracking: /^tracking-/,
  space: /^space-/,
  size: /^(?:container|measure|grid-min|sidebar|control-min|icon-size|screen-reader-size|display-measure|size(?:-.+)?)$/,
  radius: /^radius-/,
  edge: /^(?:border-|outline-|corner-cut$)/,
  clip: /^(?:panel-clip$|clip-)/,
  shadow: /^shadow-/,
  duration: /^duration-/,
  easing: /^ease-/,
  layer: /^layer-/,
  opacity: /^opacity-/,
  effect: /^(?:filter|transform|animation)-/,
};

/** @type {[RegExp, string[]][]} */
const propertyRoles = [
  [/^(?:color|.+-color|fill|stroke)$/, ["color"]],
  [/^background(?:-image)?$/, ["color", "paint"]],
  [/^font$/, ["family", "type", "weight", "line"]],
  [/^font-family$/, ["family"]],
  [/^font-size$/, ["type"]],
  [/^font-weight$/, ["weight"]],
  [/^line-height$/, ["line"]],
  [/^letter-spacing$/, ["tracking"]],
  [/^(?:margin|padding|inset)(?:-.+)?$|^(?:top|right|bottom|left|(?:row-|column-)?gap|text-underline-offset)$/, ["space", "size"]],
  [/^(?:min-|max-)?(?:width|height|inline-size|block-size)$|^(?:grid(?:-.+)?|flex-basis)$/, ["size", "space"]],
  [/^border-.+-radius$|^border-radius$/, ["radius"]],
  [/^(?:outline-(?:offset|width)|border(?:-.+)?-width|text-decoration-thickness|stroke-width)$/, ["edge"]],
  [/^outline$|^border(?:-.+)?$|^text-decoration$/, ["color", "edge"]],
  [/^(?:box-shadow|text-shadow)$/, ["shadow"]],
  [/^clip-path$/, ["clip"]],
  [/^(?:transition|animation)-(?:duration|delay)$/, ["duration"]],
  [/^(?:transition|animation)-timing-function$/, ["easing"]],
  [/^transition$/, ["duration", "easing"]],
  [/^animation$/, ["effect", "duration", "easing"]],
  [/^z-index$/, ["layer"]],
  [/^opacity$/, ["opacity"]],
  [/^(?:filter|backdrop-filter|transform)$/, ["effect"]],
];

/**
 * @param {string} filename
 * @param {string} content
 * @param {{ tokens: Set<string>, breakpoints: Set<string>, roles?: Record<string, string> }} design
 */
export function lintStyles(filename, content, design) {
  /** @type {string[]} */
  const failures = [];
  /** @param {string} message */
  const report = (message) => failures.push(filename + " " + message);
  if (inlineStyles.test(content)) report("uses inline or arbitrary styling. Use a stylesheet and tokens.");

  const styles = filename.endsWith(".css") ? [content] :
    [...content.matchAll(/<style(?:\s[^>]*)?>([\s\S]*?)<\/style>/gi)].map((entry) => entry[1]);
  for (const css of styles) {
    const stylesheet = postcss.parse(css, { from: filename });
    stylesheet.walkAtRules("media", (rule) => {
      const breakpoint = /^\(--([a-z0-9-]+)\)$/.exec(rule.params)?.[1];
      if (breakpoint && !design.breakpoints.has(breakpoint)) report("uses unknown breakpoint " + rule.params);
      if (!breakpoint && /\d(?:px|rem|em|vw|vh)/i.test(rule.params)) report("uses raw breakpoint " + rule.params);
    });
    stylesheet.walkDecls(({ prop, value }) => {
      const target = prop.toLowerCase();
      if (target.startsWith("--")) {
        report("defines " + prop + " outside the theme.");
        return;
      }
      const roles = propertyRoles.find(([property]) => property.test(target))?.[1];
      valueParser(value).walk((node) => {
        if (node.type === "function" && node.value.toLowerCase() === "var") {
          const reference = node.nodes[0];
          const name = reference?.type === "word" && reference.value.startsWith("--") && reference.value.slice(2);
          if (!name || !design.tokens.has(name) || node.nodes.length !== 1) {
            report(prop + " uses an unknown token or a fallback: " + value);
            return false;
          }
          const role = design.roles?.[name] ?? Object.entries(tokenRoles).find(([, pattern]) => pattern.test(name))?.[0];
          if (roles && (!role || !roles.includes(role))) {
            report(prop + " cannot use --" + name + " (" + (role ?? "no role") + " token). Use a " + roles.join(" or ") + " token.");
          }
          return false;
        }
        if (!governed.test(target)) return;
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
  return failures;
}

export const designTokenRoles = Object.keys(tokenRoles);
