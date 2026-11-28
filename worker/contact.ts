export interface ContactEnvironment {
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY?: string;
  CONTACT_FROM?: string;
  CONTACT_TO?: string;
  CONTACT_LIMITER?: { limit: (options: { key: string }) => Promise<{ success: boolean }> };
}
interface ContactSite {
  live: boolean;
  origin: string;
}

const bodyLimit = 24_000;
const emailPattern = /^[^\s@<>;,]+@[^\s@<>;,]+\.[^\s@<>;,]+$/;

function reply(request: Request, status: number, message: string) {
  const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
  if (request.headers.get("accept")?.includes("application/json")) {
    return Response.json({ message }, { status, headers });
  }
  return new Response(message, { status, headers: { ...headers, "Content-Type": "text/plain; charset=utf-8" } });
}

async function readForm(request: Request) {
  if (Number(request.headers.get("content-length")) > bodyLimit || !request.body) return;
  const reader = request.body.getReader();
  let bytes = 0;
  let body = "";
  const decode = new TextDecoder();
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    bytes += part.value.byteLength;
    if (bytes > bodyLimit) {
      await reader.cancel();
      return;
    }
    body += decode.decode(part.value, { stream: true });
  }
  return new URLSearchParams(body + decode.decode());
}

export async function handleContact(request: Request, env: ContactEnvironment, site: ContactSite, fetcher = fetch) {
  if (request.method !== "POST") return new Response("Method not allowed.", { status: 405, headers: { Allow: "POST" } });
  if (!site.live) return reply(request, 404, "Live contact is unavailable on this site.");
  if (request.headers.get("origin") !== site.origin || new URL(request.url).origin !== site.origin) {
    return reply(request, 403, "Use the form on the site's main domain.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/x-www-form-urlencoded") {
    return reply(request, 415, "Unsupported form format.");
  }

  const { TURNSTILE_SECRET, RESEND_API_KEY, CONTACT_FROM, CONTACT_TO, CONTACT_LIMITER } = env;
  if (!TURNSTILE_SECRET || !RESEND_API_KEY || !CONTACT_FROM || !CONTACT_TO || !CONTACT_LIMITER) {
    return reply(request, 503, "Contact is temporarily unavailable.");
  }
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return reply(request, 503, "Contact is temporarily unavailable.");

  try {
    if (!(await CONTACT_LIMITER.limit({ key: ip })).success) {
      return reply(request, 429, "Too many submissions. Please wait and try again.");
    }
    const fields = await readForm(request);
    if (!fields) return reply(request, 413, "The submission is too large.");
    const name = fields.get("name")?.trim() ?? "";
    const email = fields.get("email")?.trim() ?? "";
    const message = fields.get("message")?.trim() ?? "";
    const token = fields.get("cf-turnstile-response")?.trim() ?? "";
    if (fields.get("website")) return reply(request, 400, "Invalid submission.");
    if (name.length < 1 || name.length > 120 || email.length > 254 || !emailPattern.test(email) ||
      message.length < 10 || message.length > 4000 || !token || token.length > 2048) {
      return reply(request, 400, "Check your contact details, message, and verification.");
    }

    const challenge = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: TURNSTILE_SECRET, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!challenge.ok) return reply(request, 503, "Verification is temporarily unavailable. Try again.");
    const result = await challenge.json() as { success?: boolean; hostname?: string; action?: string };
    if (!result.success || result.hostname !== new URL(site.origin).hostname || result.action !== "contact") {
      return reply(request, 400, "Verification expired or failed. Please try again.");
    }

    const delivery = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ from: CONTACT_FROM, to: [CONTACT_TO], reply_to: email,
        subject: "New website inquiry", text: "Name: " + name + "\nEmail: " + email + "\n\n" + message }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!delivery.ok) return reply(request, 503, "Message could not be sent. Please try again.");
    return reply(request, 200, "Thanks. Your message was sent.");
  } catch {
    return reply(request, 503, "Contact is temporarily unavailable. Try again shortly.");
  }
}
