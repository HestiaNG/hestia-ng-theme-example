# Contributing

Thanks for helping improve the HestiaNG example theme. This repo is
a generic, brand-neutral starting point: light and dark override
layers for the [HestiaNG](https://github.com/HestiaNG/hestiacp) /
HestiaCP panel, a logo placeholder, and a zero-dependency preview
harness. Contributions should keep it generic — brand-specific
themes belong in your own fork (see "Make it yours" in
[README.md](README.md)).

## Ground rules

- Be kind and constructive; see the
  [Code of Conduct](CODE_OF_CONDUCT.md).
- Security issues do not belong in public issues or PRs; see
  [SECURITY.md](SECURITY.md).
- A theme is an override layer over `default.min.css`, not a
  stylesheet. Prefer re-pointing the CSS variables the default
  theme consumes; add component overrides only where the shape
  needs to change, and comment why.
- Keep every text pair at WCAG AA contrast (≥ 4.5:1) in both the
  light and dark themes, including hover states and gradient
  stops. The README's contrast section lists the pairs that
  matter; recompute, don't eyeball.

## Development setup

Requirements: Node ≥ 18. The harness has zero dependencies, so
there is nothing to install; [pnpm](https://pnpm.io) is pinned via
the `packageManager` field in `package.json` for the usual
workflow.

```sh
pnpm install --frozen-lockfile   # no-op today; keeps the lockfile honest
pnpm dev                         # preview at http://127.0.0.1:4173/preview/
```

(`node scripts/serve.mjs` works too.) Switch layers with
`?theme=example`, `?theme=example-dark`, or `?theme=none`, edit
`themes/*.css`, and reload.

## Before you open a pull request

```sh
pnpm smoke
```

That boots the preview server and checks that the preview page,
both themes, and the placeholder assets serve correctly. CI runs
the same check (plus syntax checks) on Node 20 and 24.

If your change alters how the preview looks, say so in the PR and
note whether the screenshots in `screenshots/` need refreshing.
If you change a color, include the recomputed contrast ratios for
the affected pairs.

## Pull requests

- Branch from `main`; keep the change focused on one thing.
- Write a clear description: what changed, why, and how you
  verified it (the PR template prompts for this).
- Sign off your commits (`git commit -s`) to certify you have the
  right to contribute the work under this repo's MIT license.
- Maintainers review and merge; please be patient and responsive
  to review comments.

## Reporting bugs and suggesting improvements

Use the issue templates. For a rendering bug, include the theme
(light/dark), browser, viewport width, and a screenshot if you
can — and say whether you saw it in this repo's preview harness
or in a real panel, since the harness's base layer is a stand-in
for `default.min.css`.
