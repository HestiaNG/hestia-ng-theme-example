# Security Policy

## Supported versions

This repository is an example theme and preview harness, not a
released product. Only the latest `main` is supported; fixes land
there.

| Version | Supported |
| --- | --- |
| `main` (latest) | ✅ |
| anything older | ❌ |

## Reporting a vulnerability

Please do not open a public issue for a security problem.

Report it privately through GitHub: go to the repository's
**Security** tab and choose **Report a vulnerability** (GitHub
private vulnerability reporting):
<https://github.com/HestiaNG/hestia-ng-theme-example/security/advisories/new>

Include what you found, how to reproduce it, and the impact you
see. We will acknowledge the report, investigate, and coordinate
a fix and disclosure timeline with you.

## Scope notes

- The theme files themselves are CSS override layers; the most
  relevant issues are ones that could break out of that role when
  installed in a panel (for example, a construct that loads remote
  resources unexpectedly).
- `scripts/serve.mjs` is a local development preview server. It
  binds to `127.0.0.1` by default and is not hardened for exposure
  to untrusted networks — do not run it as a public web server.
  Reports about it are still welcome, with that context in mind.
- Vulnerabilities in the HestiaNG/HestiaCP panel itself belong to
  the [hestiacp repository](https://github.com/HestiaNG/hestiacp),
  not this example theme.
