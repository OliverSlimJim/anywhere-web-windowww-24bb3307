/**
 * Hybrid browser routing helpers.
 * - Auth / challenge hosts → direct (no proxy rewrite)
 * - Known no-embed hosts → do not mount an iframe at all (clear in-OS panel)
 * - Everything else may use proxy when link rewriting is needed
 */

export function isAuthHost(host: string): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  const exact = new Set([
    "accounts.google.com",
    "myaccount.google.com",
    "login.microsoftonline.com",
    "login.live.com",
    "login.yahoo.com",
    "appleid.apple.com",
    "id.apple.com",
    "auth.openai.com",
    "sso.godaddy.com",
    "oauth.telegram.org",
    "challenges.cloudflare.com",
  ]);
  if (exact.has(h)) return true;
  if (h.endsWith(".auth0.com") || h === "auth0.com") return true;
  if (h.endsWith(".okta.com") || h.endsWith(".oktacdn.com")) return true;
  if (h.endsWith(".microsoftonline.com")) return true;
  if (h.startsWith("accounts.") && (h.endsWith(".google.com") || h.endsWith(".google.co.uk"))) return true;
  return false;
}

/** Path-based auth hints on otherwise normal hosts. */
export function isAuthUrl(url: string): boolean {
  try {
    const u = new URL(url);
    if (isAuthHost(u.hostname)) return true;
    const p = u.pathname.toLowerCase();
    if (/\/(oauth2?|authorize|signin|sign-in|login|sso|auth|challenge)\b/i.test(p)) {
      // Only treat as auth when host already looks like an IdP, or path is explicit oauth.
      if (isAuthHost(u.hostname)) return true;
      if (/\/(oauth2?|authorize)\b/i.test(p)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** Hosts that should skip proxy so first-party cookies / sessions survive. */
export function isCookieSensitiveHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  if (h === "tiktok.com" || h.endsWith(".tiktok.com")) return true;
  return false;
}

/**
 * Sites that commonly set frame-ancestors / X-Frame-Options so an iframe
 * looks "broken" or like a security failure. We never force-embed these.
 */
export function isNoEmbedHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  const exact = new Set([
    "google.com",
    "gmail.com",
    "mail.google.com",
    "drive.google.com",
    "docs.google.com",
    "facebook.com",
    "fb.com",
    "instagram.com",
    "twitter.com",
    "x.com",
    "linkedin.com",
    "github.com",
    "paypal.com",
    "chase.com",
    "bankofamerica.com",
    "wellsfargo.com",
    "amazon.com",
    "netflix.com",
    "discord.com",
    "discordapp.com",
    "openai.com",
    "chatgpt.com",
    "claude.ai",
    "nepu.io",
  ]);
  if (exact.has(h)) return true;
  // Google properties
  if (h === "google.com" || h.endsWith(".google.com") || h.endsWith(".googleusercontent.com")) return true;
  if (h.endsWith(".facebook.com") || h.endsWith(".instagram.com")) return true;
  if (h.endsWith(".apple.com")) return true;
  return false;
}

export function shouldLoadDirect(url: string): boolean {
  if (isAuthUrl(url)) return true;
  try {
    const host = new URL(url).hostname;
    if (isCookieSensitiveHost(host)) return true;
  } catch {
    /* ignore */
  }
  return false;
}

export type PageLoadMode = "proxy" | "direct" | "unavailable";

/**
 * Decide how a normal web page should load inside Deka.
 * - unavailable: do not create an iframe (site policy / known anti-embed)
 * - direct: iframe to real origin (auth / challenge recovery / cookie sites)
 * - proxy: rewrite channel when isolation is needed
 */
export function resolvePageLoadMode(url: string, opts?: { forceDirect?: boolean; forceProxy?: boolean }): PageLoadMode {
  try {
    const u = new URL(url);
    const host = u.hostname;

    if (opts?.forceProxy) return "proxy";
    if (opts?.forceDirect || isAuthUrl(url) || isCookieSensitiveHost(host)) return "direct";

    if (isNoEmbedHost(host)) return "unavailable";

    return "proxy";
  } catch {
    return "unavailable";
  }
}

export function noEmbedReason(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    return `${host} does not allow being shown inside another app. This is the site's security policy — not a DEKA bug.`;
  } catch {
    return "This address cannot be shown inside DEKA. Not a bug — the site blocks embedded browsers.";
  }
}
