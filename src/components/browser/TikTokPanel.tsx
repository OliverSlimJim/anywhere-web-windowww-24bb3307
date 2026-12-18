import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Search, TriangleAlert, Video } from "lucide-react";

import { extractTikTokVideoId } from "@/lib/browser-routing";

type Props = {
  query?: string;
  videoId?: string;
  onOpen: (url: string) => void;
  onFallback: (url: string) => void;
};

/**
 * TikTok inside DEKA:
 * - Video pages use TikTok's official embed.
 * - Search stays in-panel; paste a video link to play.
 * - No direct full-page loads.
 */
export function TikTokPanel({ query = "", videoId, onOpen }: Props) {
  const [q, setQ] = useState(query);
  const [paste, setPaste] = useState("");
  const [embedReady, setEmbedReady] = useState(false);

  useEffect(() => setQ(query), [query]);
  useEffect(() => {
    setEmbedReady(false);
  }, [videoId]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (!term) return;
    onOpen(`https://www.tiktok.com/search?q=${encodeURIComponent(term)}`);
  };

  const openPaste = (e: FormEvent) => {
    e.preventDefault();
    const raw = paste.trim();
    if (!raw) return;
    let href = raw;
    if (!/^https?:\/\//i.test(href)) href = `https://${href}`;
    const id = extractTikTokVideoId(href);
    if (id) {
      onOpen(`https://www.tiktok.com/@_/video/${id}`);
      return;
    }
    onOpen(href.startsWith("http") ? href : `https://www.tiktok.com/search?q=${encodeURIComponent(raw)}`);
  };

  return (
    <div className="home-surface flex h-full flex-col items-center gap-6 overflow-y-auto px-4 py-8">
      {videoId && (
        <div className="w-full max-w-lg">
          <div className="relative mx-auto aspect-[9/16] max-h-[70vh] w-full overflow-hidden rounded-2xl border bg-chrome shadow-[0_0_40px_oklch(0.5_0.15_25/0.12)]">
            {!embedReady && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-background/80 text-muted-foreground">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            )}
            <iframe
              key={videoId}
              title={`TikTok ${videoId}`}
              src={`https://www.tiktok.com/embed/v2/${videoId}`}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              onLoad={() => setEmbedReady(true)}
            />
          </div>
          <p className="mt-3 text-center text-[11px] text-muted-foreground">
            Official TikTok embed. Feed and login stay outside DEKA — no direct page loads.
          </p>
        </div>
      )}

      <form onSubmit={submitSearch} className="address-field h-11 w-full max-w-2xl flex-none font-sans text-sm">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search TikTok"
          className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </form>

      <form onSubmit={openPaste} className="address-field h-11 w-full max-w-2xl flex-none font-sans text-sm">
        <Video className="h-4 w-4 text-muted-foreground" />
        <input
          value={paste}
          onChange={(e) => setPaste(e.target.value)}
          placeholder="Paste a TikTok video link"
          className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
        />
      </form>

      {!videoId && (
        <div className="w-full max-w-2xl">
          <div className="flex items-start gap-2 rounded-xl border bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div>
              <p className="font-medium text-foreground">How TikTok works in DEKA</p>
              <ul className="mt-1.5 space-y-1 text-xs leading-relaxed">
                <li>• Search stays inside DEKA. Paste a video URL for the official embed player.</li>
                <li>• Full TikTok site / login is not loaded in a frame.</li>
                <li>• DEKA never opens a real-browser tab.</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
