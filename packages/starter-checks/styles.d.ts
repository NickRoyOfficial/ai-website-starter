/**
 * @param {string} filename
 * @param {string} content
 * @param {{ tokens: Set<string>, breakpoints: Set<string>, roles?: Record<string, string> }} design
 */
export function lintStyles(filename: string, content: string, design: {
    tokens: Set<string>;
    breakpoints: Set<string>;
    roles?: Record<string, string>;
}): string[];
export const designTokenRoles: string[];
