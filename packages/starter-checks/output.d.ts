/**
 * @param {string} directory
 * @param {{ origin: string, mode: "preview" | "production", budgets: { pageBytes: number, scriptBytes: number, styleBytes: number } }} site
 */
export function inspectOutput(directory: string, site: {
    origin: string;
    mode: "preview" | "production";
    budgets: {
        pageBytes: number;
        scriptBytes: number;
        styleBytes: number;
    };
}): Promise<{
    problems: string[];
    pages: number;
    scriptBytes: number;
    styleBytes: number;
}>;
