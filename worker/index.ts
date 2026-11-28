import site from "../site.config.ts";
import { handleContact, type ContactEnvironment } from "./contact.ts";

interface Environment extends ContactEnvironment {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

export default {
  fetch(request: Request, env: Environment) {
    const path = new URL(request.url).pathname;
    if (path === "/api/contact" || path === "/api/contact/") {
      return handleContact(request, env, { live: site.mode === "production" && site.contact.mode === "worker", origin: site.origin });
    }
    if (path.startsWith("/api/")) return new Response("Not found.", { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
