import http from "node:http";
import path from "node:path";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const port = Number(process.env.PORT || 4321);
const types = {
  ".html": "text/html; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".json": "application/json",
};
const errorFile = path.join(root, "404.html");
await stat(errorFile);
const send = (res, status, headers, body, method) => {
  res.writeHead(status, headers);
  res.end(method === "HEAD" ? undefined : body);
};
const redirect = (res, target) => {
  res.writeHead(301, { Location: target });
  res.end();
};
http
  .createServer(async (req, res) => {
    if (!["GET", "HEAD"].includes(req.method)) {
      send(res, 405, { Allow: "GET, HEAD" }, "", req.method);
      return;
    }
    try {
      const url = new URL(req.url, "http://localhost");
      const name = decodeURIComponent(url.pathname);
      if (name.includes("\0") || name.includes("\\") || name.split("/").includes(".."))
        throw Error("Bad path");
      const file = path.resolve(root, `.${name}`);
      if (!file.startsWith(root) && file !== path.resolve(root)) throw Error("Outside root");
      if (name.endsWith("/index.html")) {
        redirect(res, url.pathname.slice(0, -10) + url.search);
        return;
      }
      const directory = (await stat(file)).isDirectory();
      if (directory && !name.endsWith("/")) {
        redirect(res, `${url.pathname}/${url.search}`);
        return;
      }
      const target = directory ? path.join(file, "index.html") : file;
      const body = await readFile(target);
      send(
        res,
        name === "/404.html" ? 404 : 200,
        {
          "Content-Type": types[path.extname(target)] || "application/octet-stream",
          "Cache-Control": "no-cache",
          "X-Robots-Tag": "noindex",
        },
        body,
        req.method,
      );
    } catch {
      send(
        res,
        404,
        { "Content-Type": types[".html"], "X-Robots-Tag": "noindex" },
        await readFile(errorFile),
        req.method,
      );
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log(`Sportnovation local preview: http://127.0.0.1:${port}/`),
  );
