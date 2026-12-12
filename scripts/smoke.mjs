#!/usr/bin/env node
// Zero-dependency smoke test for the preview harness.
//
//   node scripts/smoke.mjs     # or: pnpm smoke
//
// Boots scripts/serve.mjs on a free loopback port, fetches the
// preview page, both themes, and the placeholder assets, and
// checks status, content type, and a content marker for each.
// Also checks that unknown paths 404 and that path traversal
// out of the repository root is refused. Exits non-zero on the
// first failure. This is what CI runs; there is no build step
// or theme bundle in this repo to check.

import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

const CHECKS = [
	{ path: "/", type: "text/html", marker: "Example Theme" },
	{ path: "/preview/", type: "text/html", marker: "Example Theme" },
	{ path: "/preview/preview.css", type: "text/css", marker: "--color-text" },
	{ path: "/preview/preview.js", type: "text/javascript", marker: "example-dark" },
	{ path: "/themes/example.css", type: "text/css", marker: "Theme Name:" },
	{ path: "/themes/example-dark.css", type: "text/css", marker: "Theme Name:" },
	{ path: "/assets/logo.svg", type: "image/svg+xml", marker: "<svg" },
	{ path: "/assets/favicon.svg", type: "image/svg+xml", marker: "<svg" },
];

function fail(message) {
	throw new Error(message);
}

async function freePort() {
	const probe = createServer();
	await new Promise((resolve, reject) => {
		probe.once("error", reject);
		probe.listen(0, "127.0.0.1", resolve);
	});
	const { port } = probe.address();
	await new Promise((resolve) => probe.close(resolve));
	return port;
}

async function fetchPath(base, path) {
	return fetch(`${base}${path}`, { signal: AbortSignal.timeout(5000) });
}

async function waitForServer(base, child) {
	const deadline = Date.now() + 10000;
	let lastError;
	while (Date.now() < deadline) {
		if (child.exitCode !== null) {
			fail(`preview server exited early with code ${child.exitCode}`);
		}
		try {
			const res = await fetchPath(base, "/preview/");
			if (res.ok) return;
			lastError = new Error(`HTTP ${res.status}`);
		} catch (error) {
			lastError = error;
		}
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	fail(`preview server did not come up: ${lastError}`);
}

async function main() {
	const port = await freePort();
	const base = `http://127.0.0.1:${port}`;
	const child = spawn(process.execPath, ["scripts/serve.mjs"], {
		cwd: root,
		env: { ...process.env, HOST: "127.0.0.1", PORT: String(port) },
		stdio: ["ignore", "pipe", "pipe"],
	});
	let serverLog = "";
	child.stdout.on("data", (chunk) => (serverLog += chunk));
	child.stderr.on("data", (chunk) => (serverLog += chunk));

	try {
		await waitForServer(base, child);

		for (const check of CHECKS) {
			const res = await fetchPath(base, check.path);
			if (!res.ok) fail(`GET ${check.path} -> HTTP ${res.status}, want 200`);
			const type = res.headers.get("content-type") || "";
			if (!type.includes(check.type)) {
				fail(`GET ${check.path} content-type "${type}", want ${check.type}`);
			}
			const body = await res.text();
			if (!body.includes(check.marker)) {
				fail(`GET ${check.path} body is missing marker "${check.marker}"`);
			}
			console.log(`ok GET ${check.path} (${body.length} bytes)`);
		}

		const missing = await fetchPath(base, "/no-such-file.css");
		if (missing.status !== 404) {
			fail(`GET /no-such-file.css -> HTTP ${missing.status}, want 404`);
		}
		console.log("ok GET /no-such-file.css -> 404");

		const traversal = await fetchPath(base, "/%2e%2e/%2e%2e/etc/passwd");
		if (traversal.ok) {
			fail("path traversal outside the repo root was served");
		}
		console.log(`ok path traversal refused (HTTP ${traversal.status})`);
	} catch (error) {
		if (serverLog.trim()) console.error(`--- preview server log ---\n${serverLog}`);
		throw error;
	} finally {
		child.kill("SIGTERM");
	}
}

main().then(
	() => console.log("smoke: all checks passed"),
	(error) => {
		console.error(`smoke: FAILED: ${error.message}`);
		process.exitCode = 1;
	},
);
