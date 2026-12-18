import { useEffect, useState, type CSSProperties } from "react";
import { Globe2, Newspaper, Power, Radio } from "lucide-react";

import {
  type DekaPreferences,
  DEFAULT_PREFERENCES,
  PREFERENCES_KEY,
  normalizePreferences,
} from "./os-config";
import { SHELL_CSS, SHELL_STYLE_ID } from "./shell-styles";
import "./deka-cozy.css";

/** Shell is offline while DEKA moves off this Lovable host. */
const APPS_OFFLINE = true;

const NEXT_SITE = "dekaos.io";

const SNOWFLAKES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 5) % 100}%`,
  delay: `${(i % 10) * 0.55}s`,
  duration: `${10 + (i % 6) * 1.6}s`,
  size: `${2 + (i % 3)}px`,
  opacity: 0.35 + (i % 4) * 0.1,
}));

function BootScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 900);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <div className="deka-boot fixed inset-0 z-[200] grid place-items-center text-foreground">
      <div className="text-center">
        <p className="deka-boot-logo">DEKA</p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.35em] text-muted-foreground">
          Systems offline
        </p>
        <div className="deka-boot-bar" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  );
}

function useClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function NewsBulletin() {
  return (
    <article className="mx-auto flex h-full max-w-2xl flex-col justify-center px-5 py-8 sm:px-8">
      <div className="rounded-2xl border border-border/70 bg-card/90 p-6 shadow-[0_24px_80px_oklch(0_0_0/0.45)] backdrop-blur-xl sm:p-8">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/15 text-primary">
            <Newspaper className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">
              System news
            </p>
            <h1 className="font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              DEKA is moving
            </h1>
          </div>
        </div>

        <div className="mb-5 flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3">
          <Globe2 className="h-4 w-4 shrink-0 text-primary" />
          <p className="text-sm text-foreground">
            <span className="text-muted-foreground">Website:</span>{" "}
            <span className="font-semibold tracking-wide">{NEXT_SITE}</span>
            <span className="ml-2 text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
              coming soon
            </span>
          </p>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p className="text-foreground">
            This build is shutting down. Apps on this host are offline.
          </p>
          <p>
            DEKA OS is moving to <strong className="text-foreground">{NEXT_SITE}</strong> — still in
            the works. The current Lovable-hosted shell got dull and buggy from platform limits and
            repeated build glitches, so we are not pouring more energy into this copy.
          </p>
          <p>
            Expect a cleaner host, fewer random blank screens, and a shell that actually feels like
            an OS again. No ETA yet — when it is ready, look for{" "}
            <strong className="text-foreground">{NEXT_SITE}</strong>.
          </p>
        </div>

        <ul className="mt-6 space-y-2 rounded-xl border border-border/60 bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
          <li className="flex items-start gap-2">
            <Power className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>Desktop apps, dock launches, and launcher are powered down on this site.</span>
          </li>
          <li className="flex items-start gap-2">
            <Radio className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span>This page is the notice board until {NEXT_SITE} is live.</span>
          </li>
        </ul>

        <p className="mt-6 text-center text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Status · migration in progress · {NEXT_SITE}
        </p>
      </div>
    </article>
  );
}

export function DekaOS() {
  const [booting, setBooting] = useState(true);
  const [preferences, setPreferences] = useState<DekaPreferences>(DEFAULT_PREFERENCES);
  const clock = useClock();

  useEffect(() => {
    if (document.getElementById(SHELL_STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = SHELL_STYLE_ID;
    style.textContent = SHELL_CSS;
    document.head.appendChild(style);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFERENCES_KEY);
      if (raw) setPreferences(normalizePreferences(JSON.parse(raw)));
    } catch {
      /* ignore */
    }
  }, []);

  const shellClass = [
    "deka-os",
    `theme-${preferences.theme}`,
    `accent-${preferences.accent}`,
    `wallpaper-${preferences.wallpaper}`,
    preferences.reduceMotion ? "reduce-motion" : "",
    "relative h-full w-full overflow-hidden",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={shellClass}
      style={{ "--deka-window-opacity": `${preferences.windowOpacity}%` } as CSSProperties}
    >
      <div className="deka-wallpaper" aria-hidden="true" />

      {preferences.snow && !preferences.reduceMotion && (
        <div className="deka-snow" aria-hidden="true">
          {SNOWFLAKES.map((f) => (
            <span
              key={f.id}
              style={{
                left: f.left,
                width: f.size,
                height: f.size,
                opacity: f.opacity,
                animationDelay: f.delay,
                animationDuration: f.duration,
              }}
            />
          ))}
        </div>
      )}

      {!booting && (
        <>
          <header className="deka-menubar">
            <span className="deka-menubar-brand">DEKA</span>
            <span className="deka-menubar-item opacity-50">Apps offline</span>
            <span className="deka-menubar-item opacity-50">News</span>
            <div className="deka-menubar-right">
              <span className="hidden sm:inline truncate max-w-[16rem] opacity-80">
                Next · {NEXT_SITE}
              </span>
              <span className="deka-menubar-clock">{clock}</span>
              <span className="deka-menubar-user">{preferences.userName}</span>
            </div>
          </header>

          <div className="deka-workspace">
            <NewsBulletin />
          </div>

          <nav className="deka-taskbar opacity-40" aria-label="Dock offline">
            <button type="button" className="deka-taskbar-btn" disabled aria-label="Offline">
              <Power className="h-5 w-5" />
            </button>
            <span className="deka-taskbar-sep" aria-hidden="true" />
            <span className="px-3 text-[11px] font-medium tracking-wide text-muted-foreground">
              {APPS_OFFLINE ? "Apps shut down" : "Ready"}
            </span>
          </nav>
        </>
      )}

      {booting && <BootScreen onDone={() => setBooting(false)} />}
    </div>
  );
}
