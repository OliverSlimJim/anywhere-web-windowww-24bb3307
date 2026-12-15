/**
 * Client-side content policy for DEKA Browser.
 * Blocks obvious adult / extreme / harmful queries and known adult hosts.
 * This is not a replacement for school filters — it is DEKA's own rule set.
 */

export type PolicyResult =
  | { ok: true }
  | { ok: false; message: string };

const BLOCKED_HOST_SUFFIXES = [
  "pornhub.com",
  "xvideos.com",
  "xnxx.com",
  "xhamster.com",
  "redtube.com",
  "youporn.com",
  "onlyfans.com",
  "chaturbate.com",
  "stripchat.com",
  "spankbang.com",
  "nhentai.net",
  "rule34.xxx",
  "gelbooru.com",
];

/** Word/phrase patterns checked against the typed query and URL text (case-insensitive). */
const BLOCKED_PATTERNS: RegExp[] = [
  /\bporn\b/i,
  /\bpornhub\b/i,
  /\bxnxx\b/i,
  /\bxvideos\b/i,
  /\bhentai\b/i,
  /\bnsfw\b/i,
  /\bonly\s*fans\b/i,
  /\bxxx\b/i,
  /\bsex\s*video/i,
  /\bnaked\b/i,
  /\bnude\b/i,
  /\berotic\b/i,
  /\bgore\b/i,
  /\bbeheading\b/i,
  /\bhow\s+to\s+(make|build)\s+(a\s+)?bomb\b/i,
  /\bhow\s+to\s+buy\s+drugs\b/i,
];

const POLICY_MESSAGE =
  "You can NOT be searching that stuff on this OS. DEKA blocks adult and harmful content.";

function hostBlocked(hostname: string): boolean {
  const h = hostname.toLowerCase().replace(/^www\./, "");
  return BLOCKED_HOST_SUFFIXES.some((s) => h === s || h.endsWith("." + s));
}

function textBlocked(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  return BLOCKED_PATTERNS.some((re) => re.test(t));
}

/** Check free-typed address bar / search text before resolveInput. */
export function checkSearchInput(raw: string): PolicyResult {
  if (textBlocked(raw)) return { ok: false, message: POLICY_MESSAGE };
  return { ok: true };
}

/** Check a resolved navigation entry (URL or about: / direct: / proxy:). */
export function checkNavigationEntry(entry: string): PolicyResult {
  let raw = entry;
  if (raw.startsWith("direct:")) raw = raw.slice("direct:".length);
  if (raw.startsWith("proxy:")) raw = raw.slice("proxy:".length);

  if (textBlocked(raw)) return { ok: false, message: POLICY_MESSAGE };

  try {
    if (/^https?:\/\//i.test(raw)) {
      const u = new URL(raw);
      if (hostBlocked(u.hostname)) return { ok: false, message: POLICY_MESSAGE };
      const hay = `${u.hostname}${u.pathname}${u.search}`;
      if (textBlocked(hay)) return { ok: false, message: POLICY_MESSAGE };
    }
  } catch {
    /* ignore parse errors */
  }

  return { ok: true };
}
