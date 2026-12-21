# Site Viewer

Search + content viewer (from SearchSite-Beta).

## Run locally

```bash
node server.js
```

Open http://localhost:3000

## Env vars (optional)

- `MARGINALIA_API_KEY` — defaults to `public`
- `TAVILY_API_KEY` — enables Tavily as search fallback
- `PORT` — defaults to 3000
- `BLOCKLIST` — comma-separated hostnames to block

## Note

This is a simple Node server. It needs a host that can run Node (e.g. Render), not a static frontend-only host.
