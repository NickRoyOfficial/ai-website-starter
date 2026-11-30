import { spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { staticHeaders } from "./headers.ts";
import { resolveSite } from "../src/lib/site.ts";

const port = Number(process.env.STARTER_BROWSER_PORT ?? "4327");
const origin = "http://127.0.0.1:" + port;
const directory = resolve(process.env.STARTER_BROWSER_DIST ?? "dist");
if (process.env.SITE_FIXTURE) {
  const build = spawnSync(process.execPath, ["tools/astro.ts", "build", "--outDir", directory], { stdio: "inherit" });
  if (build.error) throw build.error;
  if (build.status !== 0) process.exit(build.status ?? 1);
}
const headers = Object.fromEntries(staticHeaders(resolveSite()).split("\n").filter((line) =>
  line.startsWith("  ") && !line.includes("Cache-Control")).map((line) => {
  const index = line.indexOf(":");
  return [line.slice(2, index), line.slice(index + 1).trim()];
}));
const types: Record<string, string> = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".xml": "application/xml", ".txt": "text/plain" };

createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", origin);
    const pathname = decodeURIComponent(url.pathname);
    let file = resolve(directory, "." + pathname);
    if (file !== directory && !file.startsWith(directory + sep)) {
      response.writeHead(400).end();
      return;
    }
    if (pathname.endsWith("/")) file = resolve(file, "index.html");
    const found = await stat(file).then((info) => info.isFile(), () => false);
    if (!found && await stat(resolve(file, "index.html")).then((info) => info.isFile(), () => false)) {
      response.writeHead(301, { Location: pathname + "/" }).end();
      return;
    }
    if (!found) file = resolve(directory, "404.html");
    response.writeHead(found ? 200 : 404, { ...headers, "Content-Type": types[extname(file)] ?? "application/octet-stream" });
    response.end(await readFile(file));
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, "127.0.0.1");
