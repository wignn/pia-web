# PIA Web (pia.orpia.my.id)

Standalone SaaS landing page and Developer Console for the Orpia Labs PIA Engine market-data platform.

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

Open `http://localhost:3000`. By default, `next.config.ts` rewrites `/api/v1/:path*` to `CONTROL_PLANE_INTERNAL_URL` (`http://localhost:8081`), avoiding cross-origin cookie issues during development and same-origin deployments.

## Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | `https://pia.orpia.my.id` | Canonical URL for metadata, robots, and sitemap |
| `NEXT_PUBLIC_CONTROL_PLANE_URL` | *(empty)* | Optional public control-plane base URL; leave empty to use `/api/v1/:path*` rewrite |
| `CONTROL_PLANE_INTERNAL_URL` | `http://localhost:8081` | Server-side rewrite target for `/api/v1/:path*` |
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

## Vercel Deployment

1. Import `orpia-labs/pia-web` into Vercel with Next.js preset (`bun run build` or `npm run build`).
2. Attach custom domain `pia.orpia.my.id`.
3. Configure DNS record in your DNS provider pointing `pia.orpia.my.id` to Vercel.
4. Set `CONTROL_PLANE_INTERNAL_URL` (for example `https://auth.orpia.my.id`, or `https://contorl.wign.dev` during migration) and verify `CORS` allows `https://pia.orpia.my.id` on the Rust `control-plane` service.
5. Configure OAuth redirect URIs for Google and GitHub to return to `https://pia.orpia.my.id/auth/callback/google` and `https://pia.orpia.my.id/auth/callback/github`.

## Compatibility Redirects

- `/portal`, `/saas`, `/login` redirect temporarily to `/console`.
- `/register` redirects temporarily to `/console?mode=register`.
- `/portal/account` redirects temporarily to `/console?tab=settings`.
- `/portal/docs` redirects temporarily to `NEXT_PUBLIC_DOCS_URL`.
