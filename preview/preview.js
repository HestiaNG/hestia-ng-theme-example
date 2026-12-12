// Preview harness loader — no dependencies.
//
// Fetches a theme file from ../themes/, applies the two transforms
// the hestiacp theme bundler (lightningcss) performs at build time,
// and injects the result as a <style> layer after preview.css
// (the default.min.css stand-in):
//   1. drop the @import of ../media_queries — that file lives in
//      hestiacp (web/css/src/media_queries.css), not in this repo;
//   2. expand the --viewport-small/medium/large custom media
//      queries into the plain min-width queries they alias.
// CSS nesting and color-mix are left as-is: current browsers
// support both natively, and lightningcss compiles them for the
// panel's browser targets at build time.
//
// Theme selection: ?theme=example (default), ?theme=example-dark,
// or ?theme=none to see the base layer with no theme at all.

const THEMES = {
	example: "../themes/example.css",
	"example-dark": "../themes/example-dark.css",
	none: null,
};

const CUSTOM_MEDIA = {
	"--viewport-small": "(min-width: 480px)",
	"--viewport-medium": "(min-width: 768px)",
	"--viewport-large": "(min-width: 1024px)",
};

// Color variables shown in the swatch grid, in theme-file order.
const SWATCH_VARS = [
	"--color-text",
	"--color-text-link",
	"--color-text-link-hover",
	"--color-text-heading",
	"--color-background",
	"--alert-info-color",
	"--alert-danger-color",
	"--alert-success-color",
	"--icon-color-teal",
	"--icon-color-purple",
	"--icon-color-maroon",
	"--icon-color-red",
	"--icon-color-green",
	"--icon-color-orange",
	"--icon-color-blue",
	"--icon-color-lightblue",
	"--chart-label-color",
	"--chart-grid-color",
	"--chart-line-1-color",
	"--chart-line-2-color",
	"--chart-line-3-color",
];

function transform(css) {
	let out = css.replace(/@import[^;]+;\s*/g, "");
	for (const [name, query] of Object.entries(CUSTOM_MEDIA)) {
		out = out.split(`(${name})`).join(query);
	}
	return out;
}

function renderSwatches() {
	const styles = getComputedStyle(document.documentElement);
	const grid = document.getElementById("swatches");
	grid.textContent = "";
	for (const name of SWATCH_VARS) {
		const value = styles.getPropertyValue(name).trim() || "(default)";
		const item = document.createElement("div");
		item.className = "swatch";
		const chip = document.createElement("span");
		chip.className = "swatch-chip";
		chip.style.background = value.startsWith("(") ? "transparent" : value;
		const label = document.createElement("span");
		label.textContent = `${name}: ${value}`;
		item.append(chip, label);
		grid.append(item);
	}
}

async function loadTheme(name) {
	if (!(name in THEMES)) name = "example";
	const styleEl = document.getElementById("theme");
	const nameEl = document.getElementById("theme-name");
	const url = THEMES[name];
	if (url === null) {
		styleEl.textContent = "";
		nameEl.textContent = "(none — base layer only)";
	} else {
		const response = await fetch(url);
		if (!response.ok) {
			nameEl.textContent = `failed to load ${url} (${response.status})`;
			return;
		}
		styleEl.textContent = transform(await response.text());
		nameEl.textContent = `themes/${name}.css`;
	}
	document.title = `Example Theme (${name}) — HestiaNG preview`;
	renderSwatches();
}

const initial = new URLSearchParams(location.search).get("theme") || "example";
loadTheme(initial);

for (const button of document.querySelectorAll("[data-theme-choice]")) {
	button.addEventListener("click", () => {
		const name = button.dataset.themeChoice;
		const url = new URL(location.href);
		url.searchParams.set("theme", name);
		history.replaceState(null, "", url);
		loadTheme(name);
	});
}
