/**
 * @param {unknown} raw
 * @param {{ policies: { id: string, status: "draft" | "reviewed", reviewedBy?: string, effectiveDate?: string }[],
 *   contactMode: "off" | "preview" | "worker", live: boolean, now?: string }} site
 * @returns {Finding[]}
 */
export function inspectReviews(raw: unknown, { policies, contactMode, live, now }: {
    policies: {
        id: string;
        status: "draft" | "reviewed";
        reviewedBy?: string;
        effectiveDate?: string;
    }[];
    contactMode: "off" | "preview" | "worker";
    live: boolean;
    now?: string;
}): Finding[];
/**
 * @param {string} origin
 * @param {boolean} shouldIndex
 * @param {typeof fetch} request
 * @returns {Promise<Finding[]>}
 */
export function probeLiveSite(origin: string, shouldIndex: boolean, request?: typeof fetch): Promise<Finding[]>;
export type Finding = {
    status: "passed" | "failed" | "reviewed" | "needs-review" | "not-applicable";
    source: "automated" | "manual";
    location: string;
    message: string;
    blocking: boolean;
};
