# HestiaNG Example Theme

A generic, brand-neutral example theme for the
[HestiaNG](https://github.com/HestiaNG/hestiacp) / HestiaCP control
panel — light and dark — meant to be copied, renamed, and rebranded.
Every placeholder is marked `YOUR-BRAND` / `YOUR NAME` / `YOUR LOGO`
so you can find them all with one search.

| Light (`themes/example.css`) | Dark (`themes/example-dark.css`) |
| --- | --- |
| ![Example theme, light, 1440px](screenshots/preview-example-1440.png) | ![Example theme, dark, 1440px](screenshots/preview-example-dark-1440.png) |

Mobile (390px) shots: [light](screenshots/preview-example-390.png) ·
[dark](screenshots/preview-example-dark-390.png). All four are the
preview harness in this repo, described below.

## How HestiaNG theming works

The one idea everything else follows from: **a theme is an override
layer, not a stylesheet.**

```
┌─────────────────────────────────────────────────────────┐
│  your theme        example.min.css   (loaded second)    │  ← this repo
├─────────────────────────────────────────────────────────┤
│  default theme     default.min.css   (always loaded)    │  ← layout,
│                                                         │    components,
└─────────────────────────────────────────────────────────┘    variables
```

- The panel **always loads `default.min.css` first**. It carries the
  layout, every component, and a set of CSS variables (`--color-text`,
  `--top-bar-background`, `--icon-color-blue`, …) that its rules
  consume.
- If the user has selected a non-default theme, that theme's CSS is
  loaded **after** the default. Your theme re-points the variables
  and overrides the component classes whose shape you want to change.
  Anything you don't mention keeps its default styling — deleting a
  rule from a theme is always safe, it just falls back.
- Theme **source** lives in the hestiacp repo at
  `web/css/src/themes/*.css` (next to `default.css`, `dark.css`,
  `flat.css`, `vestia.css`, `webhostingcoop.css`). The panel build
  (`apps/panel/scripts/build-theme.mjs`, lightningcss) bundles each
  source file to `apps/panel/public/hestia/themes/*.min.css`. The
  **filename is the theme name**: `example.css` → theme `example`,
  `example-dark.css` → theme `example-dark`.
- The bundled output is committed, and CI re-runs the build in check
  mode (`theme:check`) and fails on drift — so a source edit without
  a rebuild is a red build, by design (see Troubleshooting).
- Themes are selected **per user**, not globally: in the panel's
  server/user settings, or from the CLI with
  `v-change-user-theme <user> <theme>`. `v-list-sys-themes` lists
  what the server can offer.

Because the default layer does the heavy lifting, a complete theme
is mostly one `:root` block. The files here also demonstrate
component overrides (top bar, buttons, cards, tables, login, …) so
you can see where shape changes go — each block is independent and
commented with why it exists.

## What's in this repo

```
themes/
  example.css        light theme — read this one first, it explains itself
  example-dark.css   dark companion, same structure
assets/
  logo.svg           YOUR LOGO placeholder (mark + wordmark)
  favicon.svg        YOUR-BRAND favicon placeholder (mark only)
preview/
  index.html         preview page: top bar, dashboard, list, forms, login
  preview.css        stand-in for default.min.css (NOT part of the theme)
  preview.js         fetches a theme file and injects it as the override layer
scripts/
  serve.mjs          zero-dependency static server for the preview
screenshots/         preview at 1440px and 390px, light and dark
package.json         pnpm pin + `dev` script; no dependencies at all
```

## Preview it locally

No install needed — the harness has zero dependencies (Node ≥ 18):

```sh
pnpm dev            # or: node scripts/serve.mjs
# → http://127.0.0.1:4173/preview/
```

(`pnpm install` is a no-op here; there is nothing to install. It
exists only so the usual workflow doesn't surprise anyone.)

The preview page shows a top bar, main menu, dashboard cards and
chart, a units-table list, forms/buttons/tabs/alerts/modal, the
login page, and a live swatch grid of the theme's color variables.
Use the toggle at the top — or the URL — to switch layers:

- `?theme=example` — light theme over the base layer
- `?theme=example-dark` — dark theme over the base layer
- `?theme=none` — base layer only, so you can see exactly what the
  override layer changes

Edit `themes/*.css`, reload, done. Two honest caveats about the
harness: `preview/preview.css` is a small stand-in for
`default.min.css`, not the real thing, so component *layout* is
approximate; and `preview.js` performs the two transforms the real
bundler would — it drops the `@import "../media_queries"` line
(that file lives in hestiacp) and expands the
`--viewport-small/medium/large` custom media queries into plain
`min-width` queries. Variables, nesting, and `color-mix()` reach
the browser exactly as written in the theme file.

## Make it yours

### 1. Rename

Copy `themes/example.css` to `themes/yourbrand.css` (and the dark
file likewise), then update the header comment — the panel's theme
listing reads it:

```css
/*
    Theme Name:  Your Brand
    Author:      YOUR NAME (YOUR-BRAND)
    Website:     example.com
*/
```

The filename becomes the theme name users select, so keep it
lowercase-hyphenated. Rename the `--example-*` token prefix to your
brand while you're at it (`--acme-primary`, …) — those names are
this example's invention, not Hestia's.

### 2. Palette: edit the token block

Each theme file opens its `:root` with a small set of brand tokens.
Everything else routes through them, so rebranding is a one-place
change:

```css
--example-primary: #4f46e5;        /* YOUR-BRAND primary (buttons, focus) */
--example-primary-hover: #4338ca;  /* YOUR-BRAND primary, hovered */
--example-accent: #0f766e;         /* YOUR-BRAND accent (hover, highlights) */
--example-surface: #ffffff;        /* cards, rows, inputs */
--example-border: #cbd5e1;         /* hairlines */
--example-muted: #475569;          /* secondary text */
--example-radius: 0.5rem;          /* corner radius */
--example-radius-lg: 0.75rem;
--example-shadow: 0 8px 24px rgb(15 23 42 / 12%);
```

The shipped palette is a generic slate/indigo/teal. Replace it with
your brand's — then check contrast (next section) before you ship.

### 3. The Hestia variables

Below the tokens, each file sets **all 29 variables** `default.css`
consumes, each with an inline comment. Set all of them: an omitted
variable silently keeps its default blue-grey value, which reads as
a bug next to your palette (and glares in a dark theme).

| Group | Variables | Notes |
| --- | --- | --- |
| Base | `--font-family`, `--border-radius-base` | Panel-wide font stack; radius buttons/inputs/badges derive from |
| Colors | `--color-text`, `--color-text-link`, `--color-text-link-hover`, `--color-text-heading`, `--color-background` | Body text, links, headings, page background |
| Alerts | `--alert-border-color`, `--alert-box-shadow`, `--alert-text-shadow`, `--alert-info-color`, `--alert-danger-color`, `--alert-success-color` | White text sits on the three colors — check contrast against white |
| Icons | `--icon-color-{teal,purple,maroon,red,green,orange,blue,lightblue}` | The eight object-type hues; keep them mutually distinct so lists stay scannable |
| Top bar | `--top-bar-background`, `--top-bar-box-shadow`, `--top-bar-border-bottom` | White text on it; check the *lightest* gradient stop |
| Charts | `--chart-label-color`, `--chart-grid-color`, `--chart-line-{1,2,3}-color` | Labels are text (≥ 4.5:1); grid stays quiet |

### 4. Contrast: keep every text pair ≥ 4.5:1

Both shipped themes hold WCAG AA (≥ 4.5:1) for every text pair,
computed, not eyeballed. The pairs that matter:

| Pair | Light | Dark |
| --- | --- | --- |
| Text on background | 13.98:1 | 14.48:1 |
| Heading on background | 17.06:1 | 17.06:1 |
| Link on background | 7.55:1 | 8.96:1 |
| Link hover on background | 5.23:1 | 12.07:1 |
| Muted text on background/surface | 7.24:1 | 5.71:1 |
| White on primary button | 6.29:1 | 6.29:1 |
| White on alert info / danger / success | 9.93 / 6.47 / 7.13:1 | 9.93 / 8.31 / 9.11:1 |
| White on top bar (lightest stop) | 11.42:1 | 15.99:1 |
| Icon colors (worst of eight) | 5.02:1 on white | 6.45:1 on background |

Traps the files call out where they bite:

- **Gradients**: check text against the lightest stop, not the
  average. An accent that passes on the dark end can fail on the
  light end (the logout link stays plain white for this reason).
- **Hover states are text pairs too.** In the dark theme the primary
  button darkens on hover because white on the usual "one step
  lighter" indigo is 4.47:1 — just under AA.
- **Dark is not inverted light.** Surfaces lighten as they rise,
  brand colors lighten so they survive on dark backgrounds, and a
  light theme's error red (`#b91c1c`) is 2.26:1 on the dark card —
  unreadable. Recompute every pair per theme.
- Muted/helper text and chart labels count as text. "It's only a
  hint" is not an exemption.

Any contrast checker works; the ratio formula is
`(L1 + 0.05) / (L2 + 0.05)` over relative luminance. If you change
a color, re-check its pair and update the table in the file header.

### 5. Component overrides

After `:root`, each file overrides the components a brand usually
touches, in commented blocks: top bar (`.top-bar`, `.app-header`,
`.top-bar-menu-link`, notifications), main menu, toolbar, units
table (header/rows/cells/badges), cards/stats/collapsible headers,
forms (`.form-control`, `.form-select`, `.form-label`, `.hint`),
buttons (`.button`, `-secondary`, `-danger`, `-circle`,
`-floating`), tabs, login/reset (`.page-login`, `.login`,
`.login-title`, `.login-form-link`), footer, alerts, modal.

Rules of the road:

- **Delete freely.** Each block is independent; removing one returns
  that component to its default shape with your colors.
- **Add sparingly.** If a color can do it via a variable, don't add
  a rule. Every override is a surface that can drift when the panel
  markup changes.
- Nesting (`&:hover`) and the breakpoint aliases
  `@media (--viewport-small)` (480px), `--viewport-medium` (768px),
  `--viewport-large` (1024px) are compiled by the theme bundler —
  the `@import url("../media_queries");` at the top of each file is
  what makes those aliases available, and its path is relative to
  the installed location (`web/css/src/themes/`). Keep it verbatim.
- If you change `.top-bar` height, change `.app-header`
  `padding-top` to match, or content slides under the fixed header.
- Never remove a focus ring without replacing it.

### 6. Fonts

`--font-family` ships as a system stack: no download, no flash of
unstyled text, looks native everywhere. If your brand font matters,
name it first in the stack and make sure your fork actually serves
it — a font-family nobody loads just falls through to the next name.
Self-host the files in your fork (don't hotlink a font CDN from a
control panel; it leaks your users' IPs and breaks offline). The
WebHosting.coop reference theme below uses Raleway this way.

### 7. Logo and favicon

`assets/logo.svg` is a `YOUR LOGO` placeholder; `assets/favicon.svg`
is the mark alone. Replace both with your artwork:

- **SVG, self-contained.** No external fonts or images inside the
  file — convert wordmark text to outlines, or use a generic
  `font-family` stack as the placeholder does.
- **Design for both surfaces.** The logo appears on the dark top bar
  and on the login card (light in the light theme, dark in the dark
  theme). Either make one mark that reads on both, put it on a
  light chip (as the preview does), or ship a light/dark pair and
  swap per theme.
- **Favicon = bold mark, no text.** It renders at 16–32px. An SVG
  favicon covers current browsers; if your fork needs legacy
  coverage, also export `.ico`/PNG sizes from the same artwork.
- Wiring the files into the panel (which paths your fork serves the
  logo and favicon from) is a fork-level change, not something the
  theme CSS controls — check how your hestiacp build copies static
  assets (`apps/panel/scripts/build-theme.mjs` copies logos/fonts
  into the panel's public dir) and replace the files there.

### 8. Presets / token-driven themes (advanced)

If your brand already has design tokens (a `--brand-*` custom
property set, a theme package, light/dark presets), route the
Hestia variables through them with fallbacks:

```css
--color-text: var(--brand-text, #1e293b);
--color-text-link: var(--brand-primary, #4338ca);
```

With no tokens loaded, the fallbacks render your brand as-is; where
your app sets `--brand-*` on `:root` (preset switchers, dark mode),
the panel recolors live. This is exactly how the real-world
reference theme works — see below.

## Install into a hestiacp fork

1. Copy the theme source into your fork (renamed, rebranded):

   ```sh
   cp themes/yourbrand.css themes/yourbrand-dark.css \
      /path/to/hestiacp/web/css/src/themes/
   ```

2. Build the panel theme bundles. This bundles **every** file in
   `web/css/src/themes/` to `apps/panel/public/hestia/themes/*.min.css`:

   ```sh
   cd /path/to/hestiacp/apps/panel
   pnpm theme:build
   ```

3. Commit **both** the source and the generated
   `public/hestia/themes/yourbrand.min.css` (and `-dark`). The
   output is checked in on purpose; CI runs the drift gate:

   ```sh
   pnpm theme:check   # fails if committed bundles ≠ fresh build
   ```

4. Deploy your fork as usual, then select the theme per user — in
   the panel's server/user settings, or:

   ```sh
   v-list-sys-themes                    # confirm yourbrand is listed
   v-change-user-theme admin yourbrand  # per user, not global
   ```

   (There is also a custom-themes directory on installed servers —
   `v-list-sys-themes` scans it for plain `.css` files. Check
   `HESTIA_THEMES_CUSTOM` in your server's `hestia.conf` if you want
   to drop a theme onto a live box without rebuilding; the fork +
   build route above is the one that survives upgrades and CI.)

5. Hard-refresh the panel (CSS is cached aggressively) and check
   the login page, a list view, and a form — the three surfaces
   themes most often break.

## Real-world reference: WebHosting.coop

This example is deliberately generic. For a production theme built
the same way, read the WebHosting.coop theme:

- `web/css/src/themes/webhostingcoop.css` in
  [HestiaNG/hestiacp](https://github.com/HestiaNG/hestiacp) — a full
  brand theme as an override layer, routing every variable through
  `--whc-*` design tokens with brand fallbacks (the preset pattern
  in §8), pill buttons, Raleway, copper rule under the top bar.
- `@webhostingcoop/whc-theme` — the token package behind it,
  including a `hestia.css` export for consuming the same tokens
  outside the panel.
- Live docs and a themed demo:
  <https://dev.webhosting.coop/hestia/theming>

## Troubleshooting

**`theme:check` fails / "theme drift: public/hestia/themes/…"**
You edited a source file in `web/css/src/themes/` without
rebuilding, or edited a `.min.css` by hand. Run `pnpm theme:build`
in `apps/panel` and commit the regenerated bundles. Never hand-edit
the minified output.

**My theme doesn't appear in the theme list.**
The list is built from the bundled files
(`public/hestia/themes/*.min.css` on the server), and the filename
is the theme name. Confirm the build produced
`yourbrand.min.css`, that it was deployed, and check with
`v-list-sys-themes`. A source file that was never built is
invisible.

**The panel still looks default / half-themed.**
In order: (1) theme selection is per user — is it set for *this*
user? (2) hard-refresh / clear cache; theme CSS is cached.
(3) A variable you omitted keeps its default value — half-themed
usually means a missing `--color-*` or icon color. (4) Your
component rule lost the cascade: the theme loads after
`default.min.css`, so equal specificity wins — if a rule isn't
applying, check the selector matches current panel markup.

**Login page text is unreadable.**
Below the `--viewport-small` breakpoint (480px) the login form has
no card — labels and links sit directly on the `.page-login`
backdrop. The example flips them to white there and to heading/link
colors once the card appears. If you restyle the backdrop, check
both layouts, and check your logo on both card colors.

**Colors look right in the preview but different in the panel.**
The preview's base layer is a stand-in; the real `default.min.css`
may set component backgrounds the preview doesn't. Trust the panel
for final judgment, and prefer variables over component rules so
there's less to diverge.

**Contrast failures after a rebrand.**
Recompute the pairs in §4 for *both* themes — especially white on
alerts/buttons, text on the lightest gradient stop, and hover
states. Brand colors that pass on white often fail on dark surfaces
and vice versa.

## License

MIT — see [LICENSE](LICENSE). Copy it, rename it, ship your brand.
