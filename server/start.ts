// Run the packaged build with Node 24's built-in TypeScript support.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { middleware } from "./search.ts";
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "127.0.0.1";
const root = new URL("../dist/", import.meta.url);
const types: Record<string, string> = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
  woff2: "font/woff2",
  woff: "font/woff",
};
try {
  await readFile(new URL("index.html", root));
} catch {
  console.error("Missing dist folder. Run npm ci and npm run build first.");
  process.exit(1);
}
createServer(async (req, res) => {
  const url = req.url?.split("?")[0] || "/";
  if (url === "/api/watches") {
    try {
      await middleware(req, res, () => {
        res.writeHead(404).end();
      });
    } catch {
      res.writeHead(400).end();
    }
    return;
  }
  const file = url === "/" ? "/index.html" : url;
  if (
    !/^\/(?:index\.html|mark\.svg|assets\/[\w.-]+\.(?:css|js|woff2?))$/.test(
      file,
    )
  ) {
    res.writeHead(404).end();
    return;
  }
  try {
    const data = await readFile(new URL(file.slice(1), root));
    res.setHeader("Content-Type", types[file.split(".").pop()!]);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, host, () =>
  console.log("Kronos is running at http://" + host + ":" + port),
);
