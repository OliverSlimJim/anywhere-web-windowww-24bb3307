# Anywhere Browser — Marginalia + Playwright

A browser-style web app with Marginalia search and remote Chromium rendering. Pages run JavaScript in a separate Playwright browser context and are shown as screenshots; they are not placed in an iframe and do not open tabs in the visitor's browser.

## Run locally

Requires Node.js 20+ and the operating-system libraries required by Playwright Chromium.

```bash
npm install
npx playwright install --with-deps chromium
npm start
```

Open http://localhost:3000.

## Deploy to Render

This repository includes a Dockerfile and `render.yaml`. Create a Render Blueprint from this repository, review the service and resource plan, and deploy. Chromium is installed inside the container. Set `MARGINALIA_API_KEY` if you have a Marginalia API key; otherwise the service uses the public key setting, which may be rate-limited.

## Browser behavior

- Marginalia search results open inside the app.
- Remote Chromium runs headlessly in isolated, in-memory browser contexts.
- JavaScript is enabled; service workers are disabled.
- Pop-up pages, dialogs, and downloads are blocked.
- Requests to localhost, private IP ranges, and blocked hosts are denied.
- Browser sessions expire after 15 minutes of inactivity and are limited by `MAX_BROWSER_SESSIONS` (default 12).
- The current view is delivered as a screenshot; clicks and supported keyboard input are relayed to the remote page.

## Important security and deployment notes

This is an early prototype, not a guarantee of complete browser security. URL and request filtering reduce risk but are not a substitute for a hardened network sandbox. Before exposing this service publicly, add authentication, per-user session ownership, request rate limits, and network-level egress rules that deny private/internal ranges. Keep Chromium patched and monitor resource usage. Some websites will block automation or may not work well through screenshot-based interaction.

The root app is a Node server, not a static-only site. A host must support Docker or Node.js and the Playwright Chromium runtime. A Lovable editor preview may not be able to launch Chromium itself; the remote browser service should be deployed separately and the Lovable UI should call its protected API if the project is later reintegrated with the existing TanStack/Vite application.
