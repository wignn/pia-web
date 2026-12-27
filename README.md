# PIA Web (pia.orpia.my.id)

Standalone SaaS landing page and Developer Console for the Orpia Labs PIA Engine market-data platform. Hosted independently from `pia-engine` (`https://github.com/wignn/pia-web`).

## Ecosystem

- Parent organization: `https://orpia.my.id` (`orpia-labs/orpia-web`)
- Documentation and OpenAPI 3.1: `https://docs.orpia.my.id` (`orpia-labs/orpia-docs`)
- ORCA Web client: `https://orca.orpia.my.id`
- REST gateway: `https://api.orpia.my.id`
- WebSocket gateway: `wss://ws.orpia.my.id`

## Local Development

```bash
bun install
cp .env.example .env.local
bun run dev
```

Open `http://localhost:3000`. All browser requests stay same-origin at `/api/v1/*` and are forwarded at runtime by `src/app/api/v1/[...path]/route.ts` to `CONTROL_PLANE_URL` (defaults to `https://contorl.wign.dev`).

## Standalone Runtime Proxy

Because `pia-web` is deployed separately from the `pia-engine` VPS, `src/app/api/v1/[...path]/route.ts` replaces build-time `next.config.ts` rewrites:

- Reads `CONTROL_PLANE_URL` (or `CONTROL_PLANE_INTERNAL_URL` as an alias) at request time, so switching upstream endpoints requires no rebuild.
- Defaults to `https://contorl.wign.dev` out of the box. Switch to `https://auth.orpia.my.id` once DNS for `auth.orpia.my.id` is active.
- Strips any upstream `Domain=` attribute on `Set-Cookie` and enforces `Secure` on HTTPS so `wi_jwt` remains a first-party session cookie on `pia.orpia.my.id` or `*.vercel.app`.
- Rejects invalid or traversal path segments before contacting upstream and times out cleanly with HTTP `502` JSON if upstream is unreachable.

## Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://pia.orpia.my.id` | Canonical URL for metadata, robots, and sitemap |
| `NEXT_PUBLIC_CONTROL_PLANE_URL` | *(empty)* | Keep empty to route browser calls through the same-origin `/api/v1/*` proxy |
| `CONTROL_PLANE_URL` | `https://contorl.wign.dev` | Runtime upstream control-plane origin (`CONTROL_PLANE_INTERNAL_URL` also accepted) |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.orpia.my.id` | REST gateway displayed in landing page and SDK examples |
| `NEXT_PUBLIC_WS_BASE_URL` | `wss://ws.orpia.my.id` | WebSocket gateway displayed in landing page |
| `NEXT_PUBLIC_DOCS_URL` | `https://docs.orpia.my.id` | Documentation portal URL and `/portal/docs` redirect target |
| `NEXT_PUBLIC_ORPIA_URL` | `https://orpia.my.id` | Parent organization site URL for legal and navigation links |
| `NEXT_PUBLIC_ORCA_WEB_URL` | `https://orca.orpia.my.id` | ORCA Web client URL |

## Verification

```bash
bun run typecheck
bun test
bun run build
```

On Windows, if a lock blocks `node_modules/.bin/next.exe`, invoke:

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/next/dist/bin/next build
```

## Vercel Deployment (Standalone)

1. Import `https://github.com/wignn/pia-web` into Vercel with the Next.js preset.
2. Attach custom domain `pia.orpia.my.id` (works immediately on `*.vercel.app` as well).
3. Configure DNS pointing `pia.orpia.my.id` to Vercel.
4. Optional: set `CONTROL_PLANE_URL=https://auth.orpia.my.id` once DNS is active (defaults to `https://contorl.wign.dev` with no extra setup).
5. Ensure Google and GitHub OAuth redirect URIs include `https://pia.orpia.my.id/auth/callback/google` and `https://pia.orpia.my.id/auth/callback/github`.

## Compatibility Redirects

- `/portal`, `/saas`, `/login` redirect temporarily to `/console`.
- `/register` redirects temporarily to `/console?mode=register`.
- `/portal/account` redirects temporarily to `/console?tab=settings`.
- `/portal/docs` redirects temporarily to `NEXT_PUBLIC_DOCS_URL`.
