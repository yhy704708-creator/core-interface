# Core — interface

The Core front end. Plain static files, no build step.

Pages: home, search, ai, read, visual, weather, trace, research, learn, apps,
about, updates, privacy, terms, 404.

## Deploy

```bash
npx wrangler pages deploy . --project-name core
```

`wrangler.toml`, `_headers` and `_redirects` are part of the bundle, so the same
files work on Pages as-is.

## Domain

The public host is expected to change (core.kz.ci for now, a real .com/.net
later). Nothing here should assume a fixed domain beyond the canonical and og
tags in the HTML, which are updated when the domain is settled.

## Backend

The engine lives in the sibling repo `core-engine`. It is **not wired yet**: this
interface currently runs entirely on the device, as designed. Sign in and the
account page come next.
