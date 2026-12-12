#!/usr/bin/env node
// Zero-dependency static server for the theme preview.
//
//   node scripts/serve.mjs          # http://127.0.0.1:4173/preview/
//   PORT=8080 node scripts/serve.mjs
//
// Serves the repository root so the preview can reach ../themes/
// and ../assets/ exactly as they sit on disk. Edit a theme file,
// reload the page, see the change. No build step, no install.

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";

const MIME = {
	".html": "text/html; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".ico": "image/x-icon",
	".md": "text/plain; charset=utf-8",
	".json": "application/json",
};

const server = createServer(async (req, res) => {
	try {
		let pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
		if (pathname === "/") pathname = "/preview/index.html";
		if (pathname.endsWith("/")) pathname += "index.html";
		// Resolve inside the repo root; refuse anything that escapes it.
		const filePath = normalize(join(root, pathname));
		if (!filePath.startsWith(root)) {
			res.writeHead(403).end("Forbidden");
			return;
		}
		const body = await readFile(filePath);
		res.writeHead(200, {
			"content-type": MIME[extname(filePath)] || "application/octet-stream",
			"cache-control": "no-store",
		});
		res.end(body);
	} catch {
		res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
	}
});

server.listen(port, host, () => {
	console.log(`Example theme preview: http://${host}:${port}/preview/`);
	console.log(`  light: http://${host}:${port}/preview/?theme=example`);
	console.log(`  dark:  http://${host}:${port}/preview/?theme=example-dark`);
});
