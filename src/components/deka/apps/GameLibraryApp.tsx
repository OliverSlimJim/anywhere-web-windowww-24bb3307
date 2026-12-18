import { useEffect, useRef, useState } from "react";
import { unzipSync } from "fflate";
import { FileArchive, Gamepad2, Play, Upload, X } from "lucide-react";

type LocalGame = {
  id: string;
  name: string;
  /** object URL for single HTML, or empty when using srcDoc from ZIP */
  url: string;
  srcDoc?: string;
  note?: string;
};

const MIME: Record<string, string> = {
  html: "text/html",
  htm: "text/html",
  js: "text/javascript",
  mjs: "text/javascript",
  cjs: "text/javascript",
  css: "text/css",
  json: "application/json",
  wasm: "application/wasm",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  bmp: "image/bmp",
  webp: "image/webp",
  avif: "image/avif",
  svg: "image/svg+xml",
  ico: "image/x-icon",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  wav: "audio/wav",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  webm: "video/webm",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
  otf: "font/otf",
  txt: "text/plain",
};

function mimeFor(path: string) {
  const normalized = path.toLowerCase().replace(/\.(?:br|gz)$/i, "");
  const ext = normalized.split(".").pop() ?? "";
  return MIME[ext] ?? "application/octet-stream";
}

function resolvePath(base: string, ref: string): string | null {
  if (!ref || /^(?:[a-z]+:|\/\/|#|data:|blob:)/i.test(ref)) return null;
  const clean = ref.split(/[?#]/, 1)[0] ?? "";
  const parts = (clean.startsWith("/") ? clean.slice(1) : base + clean).split("/");
  const out: string[] = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") out.pop();
    else out.push(part);
  }
  return out.join("/");
}

function rewriteCss(css: string, cssPath: string, urls: Map<string, string>) {
  const base = cssPath.includes("/") ? cssPath.slice(0, cssPath.lastIndexOf("/") + 1) : "";
  return css
    .replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/gi, (whole, _q: string, ref: string) => {
      const path = resolvePath(base, ref.trim());
      return path && urls.has(path) ? `url("${urls.get(path)}")` : whole;
    })
    .replace(/@import\s+(['"])([^'"]+)\1/gi, (whole, _q: string, ref: string) => {
      const path = resolvePath(base, ref);
      return path && urls.has(path) ? `@import "${urls.get(path)}"` : whole;
    });
}

function rewriteHtmlAssets(html: string, htmlPath: string, urls: Map<string, string>) {
  const base = htmlPath.includes("/") ? htmlPath.slice(0, htmlPath.lastIndexOf("/") + 1) : "";
  const attrs = ["src", "href", "poster", "data", "xlink:href"];
  let result = html;
  for (const attr of attrs) {
    const re = new RegExp(`(\\b${attr}\\s*=\\s*)(["'])(.*?)\\2`, "gi");
    result = result.replace(re, (whole, prefix: string, quote: string, ref: string) => {
      const path = resolvePath(base, ref.trim());
      if (!path || !urls.has(path)) return whole;
      return `${prefix}${quote}${urls.get(path)}${quote}`;
    });
  }
  result = result.replace(/style=(["'])([\s\S]*?)\1/gi, (whole, quote: string, css: string) =>
    `style=${quote}${rewriteCss(css, htmlPath, urls)}${quote}`,
  );
  return result;
}

export function GameLibraryApp() {
  const [games, setGames] = useState<LocalGame[]>([]);
  const [activeId, setActiveId] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef<string[]>([]);
  const gamesRef = useRef(games);
  gamesRef.current = games;

  useEffect(
    () => () => {
      for (const g of gamesRef.current) {
        if (g.url) URL.revokeObjectURL(g.url);
      }
      for (const u of objectUrls.current) URL.revokeObjectURL(u);
    },
    [],
  );

  const trackUrl = (url: string) => {
    objectUrls.current.push(url);
    return url;
  };

  const openZip = async (file: File): Promise<LocalGame | null> => {
    if (file.size > 100 * 1024 * 1024) {
      setError("That ZIP is over 100 MB. Try a smaller package.");
      return null;
    }
    const archive = unzipSync(new Uint8Array(await file.arrayBuffer()));
    const entries = Object.entries(archive).filter(
      ([path]) => !path.endsWith("/") && !path.split("/").some((part) => part === ".."),
    );
    const total = entries.reduce((sum, [, bytes]) => sum + bytes.byteLength, 0);
    if (total > 200 * 1024 * 1024) {
      setError("Extracted size is over 200 MB — not opened to protect memory.");
      return null;
    }
    const htmlFiles = entries.filter(([path]) => /\.html?$/i.test(path));
    const entry = htmlFiles.find(([path]) => /(^|\/)index\.html?$/i.test(path)) ?? htmlFiles[0];
    if (!entry) {
      setError("No HTML entry page was found in that ZIP.");
      return null;
    }
    const urls = new Map<string, string>();
    for (const [path, bytes] of entries) {
      const blob = new Blob(
        [bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer],
        { type: mimeFor(path) },
      );
      const url = trackUrl(URL.createObjectURL(blob));
      urls.set(path.replace(/^\.\//, ""), url);
    }
    for (const [path, bytes] of entries) {
      if (/\.css$/i.test(path)) {
        const key = path.replace(/^\.\//, "");
        if (!urls.has(key)) continue;
        const replacement = trackUrl(
          URL.createObjectURL(
            new Blob([rewriteCss(new TextDecoder().decode(bytes), path, urls)], { type: "text/css" }),
          ),
        );
        urls.set(key, replacement);
      }
    }
    let html = new TextDecoder().decode(entry[1]);
    html = rewriteHtmlAssets(html, entry[0], urls);
    return {
      id: crypto.randomUUID(),
      name: file.name,
      url: "",
      srcDoc: html,
      note: "ZIP assets mapped to local object URLs. Complex engines (Unity, service workers) may still need a real local server.",
    };
  };

  const addFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    setError("");
    setBusy(true);
    try {
      const next: LocalGame[] = [];
      for (const file of Array.from(list)) {
        if (/\.html?$/i.test(file.name)) {
          next.push({
            id: crypto.randomUUID(),
            name: file.name,
            url: trackUrl(URL.createObjectURL(file)),
            note: "Standalone HTML. If it needs images/scripts beside it, upload a ZIP of the whole folder instead.",
          });
        } else if (/\.zip$/i.test(file.name)) {
          const game = await openZip(file);
          if (game) next.push(game);
        } else {
          setError(`Skipped ${file.name} — use .html or .zip`);
        }
      }
      if (next.length) {
        setGames((cur) => [...cur, ...next]);
        setActiveId(next[0]!.id);
      }
    } catch {
      setError("Could not open that package. ZIP may be invalid, encrypted, or too large.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const removeGame = (id: string) => {
    setGames((cur) => {
      const target = cur.find((g) => g.id === id);
      if (target?.url) URL.revokeObjectURL(target.url);
      const rest = cur.filter((g) => g.id !== id);
      if (activeId === id) setActiveId(rest[0]?.id ?? "");
      return rest;
    });
  };

  const active = games.find((g) => g.id === activeId);

  return (
    <div className="flex h-full min-h-0 flex-col bg-background p-4 text-foreground">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary">
          <Gamepad2 className="h-6 w-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-xl font-semibold">Game Library</h2>
          <p className="text-xs text-muted-foreground">
            Run local HTML games or ZIP packages (HTML + assets) in a sandbox. Nothing uploads.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"
        >
          <Upload className="h-4 w-4" /> {busy ? "Opening…" : "Add HTML / ZIP"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".html,.htm,.zip,text/html,application/zip"
          multiple
          className="hidden"
          onChange={(event) => void addFiles(event.target.files)}
        />
      </div>

      {error && (
        <div role="alert" className="mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs">
          {error}
        </div>
      )}

      <div className="flex min-h-0 flex-1 gap-3">
        {games.length > 0 && (
          <aside className="w-40 shrink-0 space-y-1 overflow-y-auto sm:w-52">
            {games.map((game) => (
              <div
                key={game.id}
                className={
                  "flex items-center gap-1 rounded-lg border p-1 " +
                  (game.id === activeId ? "border-primary bg-primary/10" : "border-transparent")
                }
              >
                <button
                  type="button"
                  onClick={() => setActiveId(game.id)}
                  className="min-w-0 flex-1 truncate px-2 py-2 text-left text-xs"
                >
                  {game.srcDoc ? (
                    <FileArchive className="mr-1 inline h-3 w-3" />
                  ) : (
                    <Play className="mr-1 inline h-3 w-3" />
                  )}
                  {game.name}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${game.name}`}
                  onClick={() => removeGame(game.id)}
                  className="rounded p-1 hover:bg-secondary"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </aside>
        )}

        {active ? (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
            {active.note && (
              <p className="rounded-lg border bg-secondary/40 px-3 py-2 text-[11px] text-muted-foreground">
                <FileArchive className="mr-1 inline h-3.5 w-3.5" />
                {active.note}
              </p>
            )}
            {active.srcDoc ? (
              <iframe
                key={active.id}
                title={`Local game ${active.name}`}
                srcDoc={active.srcDoc}
                sandbox="allow-scripts allow-forms allow-pointer-lock allow-presentation allow-downloads"
                allow="autoplay; fullscreen; gamepad; screen-wake-lock"
                allowFullScreen
                className="min-h-[220px] min-w-0 flex-1 rounded-xl border bg-white"
              />
            ) : (
              <iframe
                key={active.id}
                title={`Local game ${active.name}`}
                src={active.url}
                sandbox="allow-scripts allow-forms allow-pointer-lock allow-presentation"
                allow="autoplay; fullscreen; gamepad"
                allowFullScreen
                className="min-h-[220px] min-w-0 flex-1 rounded-xl border bg-white"
              />
            )}
          </div>
        ) : (
          <div className="grid flex-1 place-items-center rounded-xl border border-dashed p-8 text-center">
            <div>
              <Gamepad2 className="mx-auto mb-3 h-10 w-10 text-primary" />
              <p className="text-sm font-semibold">Your library is ready</p>
              <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                Add a single <strong>.html</strong> file, or a <strong>.zip</strong> that contains the HTML page plus
                scripts, styles, images, and sounds. Everything runs sandboxed on this device.
              </p>
              <button
                type="button"
                className="mt-4 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                onClick={() => inputRef.current?.click()}
              >
                Select HTML or ZIP
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
