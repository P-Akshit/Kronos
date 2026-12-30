// Produce a double-clickable offline build without fetching fonts, icons or JS.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { readFile, writeFile } from "node:fs/promises";
const { output } = await build({
  configFile: false,
  logLevel: "error",
  plugins: [react()],
  build: {
    write: false,
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
});
const icon =
  "data:image/svg+xml;base64," +
  (await readFile("public/mark.svg")).toString("base64");
const source = output
  .find((x) => x.type === "chunk" && x.isEntry)
  .code.replaceAll("/mark.svg", icon)
  .replaceAll(/<\/script/gi, "<\\/script");
const css = output.find((x) => x.fileName.endsWith(".css")).source;
const html = (await readFile("index.html", "utf8"))
  .replace("/mark.svg", icon)
  .replace("</head>", () => "<style>" + css + "</style></head>")
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script type="module">' + source + "</script>",
  );
await writeFile("Kronos.html", html);
