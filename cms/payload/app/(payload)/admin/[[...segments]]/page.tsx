import config from "@payload-config";
import { generatePageMetadata, RootPage } from "@payloadcms/next/views";
import { importMap } from "../importMap.js";

type Args = Parameters<typeof RootPage>[0];

export const dynamic = "force-dynamic";
export const generateMetadata = ({ params, searchParams }: Pick<Args, "params" | "searchParams">) =>
  generatePageMetadata({ config, params, searchParams });

export default function AdminPage({ params, searchParams }: Pick<Args, "params" | "searchParams">) {
  return RootPage({ config, params, searchParams, importMap });
}
