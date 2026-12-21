// Anywhere Browser: Marginalia search + isolated Playwright Chromium sessions.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const dns = require("node:dns").promises;
const net = require("node:net");
const crypto = require("node:crypto");
const { chromium } = require("playwright");

const PORT = Number(process.env.PORT || 3000);
const MAX_SESSIONS = Number(process.env.MAX_BROWSER_SESSIONS || 12);
const SESSION_TTL_MS = 15 * 60 * 1000;
const sessions = new Map();
const BLOCKLIST = (process.env.BLOCKLIST || "").split(",").map(x => x.trim().toLowerCase()).filter(Boolean);

function isPrivate(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split(".").map(Number);
    return p[0] === 0 || p[0] === 10 || p[0] === 127 ||
      (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) ||
      (p[0] === 192 && p[1] === 168) || (p[0] === 100 && p[1] >= 64 && p[1] <= 127) ||
      (p[0] === 198 && (p[1] === 18 || p[1] === 19)) || p[0] >= 224;
  }
  const s = ip.toLowerCase();
  return s === "::" || s === "::1" || s.startsWith("fc") || s.startsWith("fd") ||
    s.startsWith("fe80") || s.startsWith("::ffff:") || s.startsWith("ff");
}
async function validateUrl(raw) {
  let u;
  try { u = new URL(raw); } catch { throw new Error("Enter a valid web address."); }
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Only HTTP and HTTPS addresses are allowed.");
  if (!u.hostname || u.username || u.password) throw new Error("That address is not allowed.");
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") ||
      BLOCKLIST.some(d => host === d || host.endsWith("." + d))) throw new Error("That destination is blocked by the browser's network safety rules.");
  let records;
  if (net.isIP(host)) records = [{ address: host }];
  else {
    try { records = await dns.lookup(host, { all: true, verbatim: true }); }
    catch { throw new Error("The destination hostname could not be resolved."); }
  }
  if (!records.length || records.some(r => isPrivate(r.address))) throw new Error("Private and local network destinations are blocked.");
  return u.href;
}
async function guardRequest(route) {
  try {
    await validateUrl(route.request().url());
    await route.continue();
  } catch {
    await route.abort("blockedbyclient").catch(() => {});
  }
}
async function getSession(id) {
  const s = sessions.get(id);
  if (!s) throw new Error("Browser session expired. Start a new session.");
  s.lastUsed = Date.now();
  return s;
}
async function snapshot(s) {
  if (!s.page || s.page.isClosed()) throw new Error("The page is no longer available.");
  const png = await s.page.screenshot({ type: "jpeg", quality: 68, fullPage: false, timeout: 10000 });
  return { image: "data:image/jpeg;base64," + png.toString("base64"), url: s.page.url(), title: await s.page.title().catch(() => s.page.url()), canGoBack: s.historyIndex > 0 };
}
async function closeSession(id) {
  const s = sessions.get(id);
  if (!s) return;
  sessions.delete(id);
  await s.context.close().catch(() => {});
}
async function createSession() {
  if (sessions.size >= MAX_SESSIONS) {
    const oldest = [...sessions.entries()].sort((a,b) => a[1].lastUsed - b[1].lastUsed)[0];
    if (oldest) await closeSession(oldest[0]);
  }
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    acceptDownloads: false,
    serviceWorkers: "block",
    permissions: [],
    javaScriptEnabled: true
  });
  await context.route("**/*", guardRequest);
  const page = await context.newPage();
  const id = crypto.randomBytes(24).toString("base64url");
  const s = { context, page, lastUsed: Date.now(), historyIndex: 0 };
  sessions.set(id, s);
  // Popups are never allowed to escape into the host browser.
  context.on("page", p => {
    if (p !== page) p.close().catch(() => {});
  });
  page.on("dialog", d => d.dismiss().catch(() => {}));
  page.on("download", d => d.cancel().catch(() => {}));
  return { id, ...(await snapshot(s)) };
}
async function searchMarginalia(q) {
  const key = process.env.MARGINALIA_API_KEY || "public";
  const response = await fetch("https://api2.marginalia-search.com/search?count=15&query=" + encodeURIComponent(q), {
    headers: { "API-Key": key, accept: "application/json" }, signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error("Marginalia search is temporarily unavailable (" + response.status + ").");
  const data = await response.json();
  return (data.results || []).filter(r => r && typeof r.url === "string").map(r => ({
    title: String(r.title || r.url).slice(0, 300), url: r.url,
    snippet: String(r.description || "").slice(0, 600)
  }));
}
function send(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    "referrer-policy": "no-referrer",
    "content-security-policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'"
  });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => { raw += chunk; if (raw.length > 16000) { reject(new Error("Request too large.")); req.destroy(); } });
    req.on("end", () => { try { resolve(JSON.parse(raw || "{}")); } catch { reject(new Error("Invalid request body.")); } });
    req.on("error", reject);
  });
}
let browser;
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, "http://localhost");
  try {
    if (req.method === "GET" && u.pathname === "/api/health") return send(res, 200, { ok: true, engine: browser ? "chromium-playwright" : "starting" });
    if (req.method === "GET" && u.pathname === "/api/search") {
      const q = (u.searchParams.get("q") || "").trim().slice(0, 300);
      if (!q) throw new Error("Type something to search.");
      return send(res, 200, { results: await searchMarginalia(q) });
    }
    if (req.method === "POST") {
      const body = await readBody(req);
      if (u.pathname === "/api/session") return send(res, 200, await createSession());
      const id = String(body.sessionId || "");
      const s = await getSession(id);
      if (u.pathname === "/api/navigate") {
        const url = await validateUrl(String(body.url || ""));
        await s.page.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 });
        await s.page.waitForTimeout(800);
        return send(res, 200, await snapshot(s));
      }
      if (u.pathname === "/api/back") {
        await s.page.goBack({ waitUntil: "domcontentloaded", timeout: 12000 }).catch(() => null);
        return send(res, 200, await snapshot(s));
      }
      if (u.pathname === "/api/reload") {
        await s.page.reload({ waitUntil: "domcontentloaded", timeout: 25000 });
        return send(res, 200, await snapshot(s));
      }
      if (u.pathname === "/api/click") {
        const x = Math.max(0, Math.min(1279, Number(body.x) || 0));
        const y = Math.max(0, Math.min(799, Number(body.y) || 0));
        await s.page.mouse.click(x, y, { timeout: 5000 });
        await s.page.waitForTimeout(650);
        return send(res, 200, await snapshot(s));
      }
      if (u.pathname === "/api/key") {
        const key = String(body.key || "");
        if (!/^(Enter|Tab|Escape|Backspace|ArrowUp|ArrowDown|ArrowLeft|ArrowRight|PageUp|PageDown|Home|End|Space)$/.test(key)) throw new Error("That key is not supported.");
        await s.page.keyboard.press(key);
        await s.page.waitForTimeout(350);
        return send(res, 200, await snapshot(s));
      }
      if (u.pathname === "/api/type") {
        const text = String(body.text || "").slice(0, 2000);
        await s.page.keyboard.type(text, { delay: 5 });
        return send(res, 200, await snapshot(s));
      }
      if (u.pathname === "/api/close") {
        await closeSession(id);
        return send(res, 200, { ok: true });
      }
    }
    if (req.method === "GET" && u.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", "referrer-policy": "no-referrer", "content-security-policy": "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'" });
      return res.end(fs.readFileSync(path.join(__dirname, "index.html")));
    }
    return send(res, 404, { error: "Not found." });
  } catch (e) {
    return send(res, 400, { error: e.message || "Request failed." });
  }
});
setInterval(() => {
  const cutoff = Date.now() - SESSION_TTL_MS;
  for (const [id, s] of sessions) if (s.lastUsed < cutoff) closeSession(id);
}, 60000).unref();
(async () => {
  try {
    browser = await chromium.launch({ headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-popup-blocking"] });
    server.listen(PORT, () => console.log("Anywhere Browser listening on " + PORT));
  } catch (e) {
    console.error("Chromium failed to start. Install Playwright Chromium and system dependencies.", e);
    process.exit(1);
  }
})();
process.on("SIGTERM", async () => {
  server.close();
  for (const id of sessions.keys()) await closeSession(id);
  if (browser) await browser.close();
});
