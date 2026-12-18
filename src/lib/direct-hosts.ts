/**
 * Browser routing helpers.
 * - Most pages: proxy channel
 * - Auth / hard no-embed hosts: unavailable panel (no broken iframe)
 * - TikTok only: direct origin iframe so feed/scroll/cookies can work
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
      if (isAuthHost(u.hostname)) return true;
      if (/\/(oauth2?|authorize)\b/i.test(p)) return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** TikTok needs the real origin for feed scroll + session cookies. Proxy kills that. */
export function isTikTokHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
  return h === "tiktok.com" || h.endsWith(".tiktok.com");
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
  if (h === "google.com" || h.endsWith(".google.com") || h.endsWith(".googleusercontent.com")) return true;
  if (h.endsWith(".facebook.com") || h.endsWith(".instagram.com")) return true;
  if (h.endsWith(".apple.com")) return true;
  return false;
}

export function shouldLoadDirect(url: string): boolean {
  try {
    return isTikTokHost(new URL(url).hostname);
  } catch {
    return false;
  }
}

export type PageLoadMode = "proxy" | "direct" | "unavailable";

/**
 * Decide how a normal web page should load inside Deka.
 * - unavailable: auth / known anti-embed (clean panel)
 * - direct: TikTok only — real site in-frame for scroll/feed/cookies
 * - proxy: everything else
 */
export function resolvePageLoadMode(
  url: string,
  opts?: { forceDirect?: boolean; forceProxy?: boolean },
): PageLoadMode {
  try {
    const u = new URL(url);
    const host = u.hostname;

    if (opts?.forceProxy) return "proxy";
    if (opts?.forceDirect || isTikTokHost(host)) return "direct";

    if (isAuthUrl(url) || isNoEmbedHost(host)) return "unavailable";

    return "proxy";
  } catch {
    return "unavailable";
  }
}

export function noEmbedReason(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (isAuthUrl(url) || isAuthHost(host)) {
      return `${host} is a sign-in or challenge page. DEKA does not load those directly in a frame.`;
    }
    return `${host} does not allow being shown inside another app. This is the site's security policy — not a DEKA bug.`;
  } catch {
    return "This address cannot be shown inside DEKA. Not a bug — the site blocks embedded browsers.";
  }
}
