import { withPayload } from "@payloadcms/next/withPayload";

// This app owns the CMS runtime and its SQLite database.
export default withPayload({
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
});
