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

The engine lives in the sibling repo `core-engine` (Cloudflare Worker, D1 + KV).
Sign in goes through it, never through this repo:

1. The header asks the engine for a Core Account sign in URL.
2. Core Account redirects back to `/auth/callback`.
3. `auth/callback.html` hands the code to the engine, which holds the client
   secret, and gets a session token back.
4. The token is kept in `localStorage` (`core.token`). No cookie: the engine is
   on another host, so the browser would not send one.

The engine host is one constant in `assets/js/core-auth.js` (`ENGINE_BASE`),
overridable with `<html data-core-engine="...">`.

Visitors never call the engine: with no token the header makes no request at all.
