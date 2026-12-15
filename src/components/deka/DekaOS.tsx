import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  Film,
  Activity,
  Calculator,
  CalendarDays,
  Code2,
  FileText,
  FolderOpen,
  Gamepad2,
  Globe2,
  Grid2X2,
  Images,
  Music,
  Palette,
  Search,
  Settings,
  Snowflake,
  TerminalSquare,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Browser } from "@/components/browser/Browser";
import { OsWindow, type DesktopWindow } from "./OsWindow";
import { ArcadeApp } from "./apps/ArcadeApp";
import { CalculatorApp } from "./apps/CalculatorApp";
import { CalendarApp } from "./apps/CalendarApp";
import { FilesApp } from "./apps/FilesApp";
import { GalleryApp } from "./apps/GalleryApp";
import { GameLibraryApp } from "./apps/GameLibraryApp";
import { GoblinClickerApp } from "./apps/GoblinClickerApp";
import { HtmlStudioApp } from "./apps/HtmlStudioApp";
import { MusicApp } from "./apps/MusicApp";
import { MoviesApp } from "./apps/MoviesApp";
import { NotesApp } from "./apps/NotesApp";
import { SettingsApp } from "./apps/SettingsApp";
import { SystemMonitorApp } from "./apps/SystemMonitorApp";
import { TerminalApp } from "./apps/TerminalApp";
import { ThemeWorkshopApp } from "./apps/ThemeWorkshopApp";
import {
  type AppId,
  type DekaPreferences,
  DEFAULT_PREFERENCES,
  PREFERENCES_KEY,
  normalizePreferences,
} from "./os-config";

/** Injected once — avoids Lovable/Vite blank screens from broken CSS side-imports. */
const COZY_STYLE_ID = "deka-cozy-style";
const COZY_CSS = `
.deka-wallpaper{position:absolute;z-index:0;inset:0;pointer-events:none}
.wallpaper-aurora .deka-wallpaper{background:radial-gradient(ellipse at 16% 16%,oklch(0.58 0.17 25 / 0.24),transparent 42%),radial-gradient(ellipse at 82% 78%,oklch(0.48 0.13 155 / 0.18),transparent 45%),linear-gradient(135deg,oklch(0.10 0.035 260),oklch(0.075 0.025 25) 58%,oklch(0.10 0.04 155))}
.wallpaper-grid .deka-wallpaper{background-image:linear-gradient(oklch(0.8 0.04 80 / 0.045) 1px,transparent 1px),linear-gradient(90deg,oklch(0.8 0.04 80 / 0.045) 1px,transparent 1px),radial-gradient(ellipse at 50% 30%,oklch(0.6 0.16 25 / 0.18),transparent 60%),linear-gradient(135deg,oklch(0.10 0.035 260),oklch(0.075 0.025 25));background-size:28px 28px,28px 28px,auto,auto}
.wallpaper-solstice .deka-wallpaper{background:radial-gradient(ellipse at 50% 110%,oklch(0.62 0.15 75 / 0.28),transparent 55%),radial-gradient(ellipse at 80% 10%,oklch(0.5 0.15 155 / 0.2),transparent 45%),linear-gradient(145deg,oklch(0.09 0.035 250),oklch(0.08 0.025 25))}
.wallpaper-hearth .deka-wallpaper{background:radial-gradient(ellipse 90% 55% at 50% 108%,oklch(0.55 0.18 45 / 0.45),transparent 58%),radial-gradient(ellipse at 18% 12%,oklch(0.42 0.12 145 / 0.22),transparent 42%),radial-gradient(ellipse at 88% 18%,oklch(0.5 0.14 25 / 0.18),transparent 40%),linear-gradient(165deg,oklch(0.11 0.03 40),oklch(0.08 0.025 25) 45%,oklch(0.07 0.03 145))}
.settings-wallpaper-preview.wallpaper-hearth{background:radial-gradient(ellipse at 50% 100%,oklch(0.55 0.18 45 / 0.5),transparent 55%),linear-gradient(165deg,oklch(0.14 0.03 40),oklch(0.1 0.03 25))}
.deka-snow{position:absolute;z-index:2;inset:0;overflow:hidden;pointer-events:none}
.deka-snow span{position:absolute;top:-16px;border-radius:50%;background:oklch(0.98 0.01 80 / 0.85);box-shadow:0 0 6px oklch(0.95 0.02 80 / 0.35);animation-name:deka-snowfall;animation-timing-function:linear;animation-iteration-count:infinite}
.deka-os.reduce-motion .deka-snow span{animation:none;opacity:0.35}
@keyframes deka-snowfall{0%{transform:translate3d(0,0,0) rotate(0deg);opacity:0.9}100%{transform:translate3d(12px,calc(100vh + 32px),0) rotate(120deg);opacity:0.35}}
.theme-yule{--background:oklch(0.12 0.03 30);--card:oklch(0.17 0.035 35 / 0.92);--popover:oklch(0.16 0.03 35);--primary:oklch(0.62 0.19 25);--primary-foreground:oklch(0.98 0.01 80);--secondary:oklch(0.2 0.03 40);--muted:oklch(0.18 0.025 35);--muted-foreground:oklch(0.78 0.03 70);--border:oklch(0.35 0.05 40 / 0.55);--ring:oklch(0.7 0.12 70);--foreground:oklch(0.94 0.02 80)}
.theme-yule .dock{border-color:oklch(0.55 0.12 45 / 0.35);background:oklch(0.14 0.03 30 / 0.82)}
.theme-swatch-yule{background:linear-gradient(135deg,oklch(0.45 0.14 145),oklch(0.55 0.18 25) 55%,oklch(0.7 0.12 70))}
.deka-os .dock{border:1px solid oklch(0.85 0.04 80 / 0.14);background:oklch(0.12 0.03 40 / 0.78);backdrop-filter:blur(20px) saturate(1.15);box-shadow:0 14px 48px oklch(0 0 0 / 0.4),inset 0 1px 0 oklch(1 0 0 / 0.06)}
.deka-os .dock-btn{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;color:oklch(0.9 0.02 80 / 0.85);transition:transform 140ms ease,background 140ms ease,color 140ms ease}
.deka-os .dock-btn:hover{color:var(--foreground);background:oklch(0.9 0.03 80 / 0.1);transform:translateY(-3px) scale(1.04)}
.deka-os .desktop-icon{backdrop-filter:blur(6px);background:oklch(0.15 0.02 40 / 0.25);border-color:oklch(0.85 0.04 80 / 0.08)}
.deka-os .desktop-icon:hover{background:oklch(0.2 0.03 40 / 0.4);border-color:oklch(0.7 0.1 50 / 0.25)}
`;

type AppDefinition = {
  id: AppId;
  name: string;
  description: string;
  icon: LucideIcon;
};

const APPS: AppDefinition[] = [
  { id: "movies", name: "Movies", description: "Archive films & streams", icon: Film },
  { id: "browser", name: "Browser", description: "Hardened web channel", icon: Globe2 },
  { id: "notes", name: "Notes", description: "Local notes", icon: FileText },
  { id: "files", name: "Files", description: "On-device files", icon: FolderOpen },
  { id: "terminal", name: "Terminal", description: "Command interface", icon: TerminalSquare },
  { id: "calculator", name: "Calculator", description: "Local calculator", icon: Calculator },
  { id: "settings", name: "Settings", description: "System settings", icon: Settings },
  { id: "arcade", name: "Arcade", description: "Training modules", icon: Gamepad2 },
  { id: "goblin-clicker", name: "Core Clicker", description: "Idle production engine", icon: Activity },
  { id: "music", name: "Music", description: "Local audio", icon: Music },
  { id: "calendar", name: "Calendar", description: "Local calendar", icon: CalendarDays },
  { id: "gallery", name: "Gallery", description: "Image viewer", icon: Images },
  { id: "html-studio", name: "HTML Studio", description: "Edit and preview HTML", icon: Code2 },
  { id: "game-library", name: "Game Library", description: "Sandboxed HTML games", icon: Gamepad2 },
  { id: "theme-workshop", name: "Theme Workshop", description: "Appearance", icon: Palette },
  { id: "system-monitor", name: "System Monitor", description: "Session diagnostics", icon: Activity },
];

const STATUSES = [
  "Hearth warm · systems steady",
  "Snow falling on the desktop",
  "Cozy channel online",
  "Lights low · focus high",
  "Winter session secured",
  "Quiet night · full control",
  "Evergreen services online",
  "Yule mode standing by",
  "Soft glow · hard shell",
  "DEKA · stay warm",
] as const;

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 7) % 100}%`,
  delay: `${(i % 12) * 0.45}s`,
  duration: `${9 + (i % 7) * 1.4}s`,
  size: `${2 + (i % 4)}px`,
  opacity: 0.45 + (i % 5) * 0.1,
}));

const INITIAL_WINDOWS: Record<AppId, DesktopWindow> = {
  movies: { id: "movies", x: 100, y: 50, width: 920, height: 620, z: 15, open: false, minimized: false, maximized: false },
  browser: { id: "browser", x: 160, y: 40, width: 960, height: 640, z: 20, open: false, minimized: false, maximized: false },
  notes: { id: "notes", x: 220, y: 70, width: 720, height: 540, z: 10, open: false, minimized: false, maximized: false },
  files: { id: "files", x: 250, y: 80, width: 760, height: 540, z: 10, open: false, minimized: false, maximized: false },
  terminal: { id: "terminal", x: 280, y: 100, width: 680, height: 440, z: 10, open: false, minimized: false, maximized: false },
  calculator: { id: "calculator", x: 340, y: 70, width: 360, height: 540, z: 10, open: false, minimized: false, maximized: false },
  settings: { id: "settings", x: 240, y: 60, width: 700, height: 580, z: 10, open: false, minimized: false, maximized: false },
  arcade: { id: "arcade", x: 180, y: 50, width: 760, height: 570, z: 10, open: false, minimized: false, maximized: false },
  "goblin-clicker": { id: "goblin-clicker", x: 150, y: 35, width: 900, height: 700, z: 10, open: false, minimized: false, maximized: false },
  music: { id: "music", x: 300, y: 90, width: 520, height: 420, z: 10, open: false, minimized: false, maximized: false },
  calendar: { id: "calendar", x: 250, y: 70, width: 560, height: 570, z: 10, open: false, minimized: false, maximized: false },
  gallery: { id: "gallery", x: 160, y: 50, width: 850, height: 620, z: 10, open: false, minimized: false, maximized: false },
  "html-studio": { id: "html-studio", x: 200, y: 60, width: 800, height: 600, z: 10, open: false, minimized: false, maximized: false },
  "game-library": { id: "game-library", x: 180, y: 55, width: 820, height: 600, z: 10, open: false, minimized: false, maximized: false },
  "theme-workshop": { id: "theme-workshop", x: 260, y: 80, width: 640, height: 520, z: 10, open: false, minimized: false, maximized: false },
  "system-monitor": { id: "system-monitor", x: 300, y: 100, width: 560, height: 480, z: 10, open: false, minimized: false, maximized: false },
};

function BootScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 900);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed inset-0 z-[200] grid place-items-center bg-background text-foreground">
      <div className="text-center">
        <p className="font-display text-3xl font-bold tracking-tight">DEKA</p>
        <p className="mt-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">Warming the hearth...</p>
      </div>
    </div>
  );
}

function safeMaxZ(w: Record<AppId, DesktopWindow>) {
  let max = 10;
  for (const win of Object.values(w)) {
    if (win && typeof win.z === "number" && win.z > max) max = win.z;
  }
  return max;
}

export function DekaOS() {
  const [booting, setBooting] = useState(true);
  const [windows, setWindows] = useState<Record<AppId, DesktopWindow>>(INITIAL_WINDOWS);
  const [activeApp, setActiveApp] = useState<AppId>("browser");
  const [launcher, setLauncher] = useState(false);
  const [query, setQuery] = useState("");
  const [statusIdx, setStatusIdx] = useState(0);
  const [preferences, setPreferences] = useState<DekaPreferences>(DEFAULT_PREFERENCES);
  const [pinnedApps] = useState<AppId[]>(["browser", "movies", "files", "notes", "terminal"]);
  const [shellError, setShellError] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (typeof document === "undefined") return;
      if (!document.getElementById(COZY_STYLE_ID)) {
        const el = document.createElement("style");
        el.id = COZY_STYLE_ID;
        el.textContent = COZY_CSS;
        document.head.appendChild(el);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PREFERENCES_KEY);
      if (raw) setPreferences(normalizePreferences(JSON.parse(raw)));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    } catch { /* ignore */ }
  }, [preferences]);

  useEffect(() => {
    const id = window.setInterval(() => setStatusIdx((i) => (i + 1) % STATUSES.length), 8000);
    return () => window.clearInterval(id);
  }, []);

  const appById = useMemo(() => Object.fromEntries(APPS.map((a) => [a.id, a])) as Record<AppId, AppDefinition>, []);

  const openApp = useCallback((id: AppId) => {
    setWindows((w) => {
      const prev = w[id] ?? INITIAL_WINDOWS[id];
      if (!prev) return w;
      const maxZ = safeMaxZ(w);
      return { ...w, [id]: { ...prev, open: true, minimized: false, z: maxZ + 1 } };
    });
    setActiveApp(id);
    setLauncher(false);
  }, []);

  const focusApp = useCallback((id: AppId) => {
    setWindows((w) => {
      const prev = w[id];
      if (!prev) return w;
      const maxZ = safeMaxZ(w);
      return { ...w, [id]: { ...prev, z: maxZ + 1, minimized: false } };
    });
    setActiveApp(id);
  }, []);

  const closeApp = useCallback((id: AppId) => {
    setWindows((w) => {
      const prev = w[id];
      if (!prev) return w;
      return { ...w, [id]: { ...prev, open: false } };
    });
  }, []);

  const patchWindow = useCallback((id: AppId, patch: Partial<DesktopWindow>) => {
    setWindows((w) => {
      const prev = w[id];
      if (!prev) return w;
      return { ...w, [id]: { ...prev, ...patch } };
    });
  }, []);

  const dockAction = useCallback((id: AppId) => {
    const state = windows[id];
    if (!state || !state.open) openApp(id);
    else if (state.minimized || activeApp !== id) focusApp(id);
    else patchWindow(id, { minimized: true });
  }, [windows, activeApp, openApp, focusApp, patchWindow]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return APPS;
    return APPS.filter((a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
  }, [query]);

  const renderApp = (id: AppId): ReactNode => {
    try {
      switch (id) {
        case "browser": return <Browser />;
        case "notes": return <NotesApp />;
        case "files": return <FilesApp />;
        case "terminal": return <TerminalApp userName={preferences.userName} onOpenApp={openApp} />;
        case "calculator": return <CalculatorApp />;
        case "settings": return <SettingsApp preferences={preferences} userName={preferences.userName} onChange={setPreferences} />;
        case "arcade": return <ArcadeApp chaosMode={preferences.chaosMode} onSecret={() => undefined} />;
        case "goblin-clicker": return <GoblinClickerApp userName={preferences.userName} />;
        case "movies": return <MoviesApp />;
        case "music": return <MusicApp />;
        case "calendar": return <CalendarApp />;
        case "gallery": return <GalleryApp />;
        case "html-studio": return <HtmlStudioApp />;
        case "game-library": return <GameLibraryApp />;
        case "theme-workshop": return <ThemeWorkshopApp preferences={preferences} onChange={setPreferences} />;
        case "system-monitor": return <SystemMonitorApp />;
        default: return null;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "App failed to load";
      return <div className="grid h-full place-items-center p-4 text-sm text-muted-foreground">{msg}</div>;
    }
  };

  if (shellError) {
    return (
      <div className="grid h-full place-items-center bg-background p-6 text-foreground">
        <div className="max-w-md text-center">
          <p className="font-display text-xl font-semibold">DEKA hit a snag</p>
          <p className="mt-2 text-sm text-muted-foreground">{shellError}</p>
          <button type="button" className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground" onClick={() => setShellError(null)}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`deka-os theme-${preferences.theme} accent-${preferences.accent} wallpaper-${preferences.wallpaper}${preferences.reduceMotion ? " reduce-motion" : ""} relative h-full w-full overflow-hidden`}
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
          <div className="desktop-icons absolute left-3 top-12 z-10 flex flex-col gap-2">
            {APPS.slice(0, 8).map((app) => (
              <button key={app.id} type="button" className="desktop-icon" onClick={() => openApp(app.id)}>
                <app.icon className="h-6 w-6" />
                <span>{app.name}</span>
              </button>
            ))}
          </div>

          {APPS.map((app) => {
            const win = windows[app.id];
            if (!win?.open) return null;
            return (
              <OsWindow
                key={app.id}
                title={app.name}
                icon={app.icon}
                state={win}
                active={activeApp === app.id}
                onFocus={() => focusApp(app.id)}
                onClose={() => closeApp(app.id)}
                onChange={(patch) => patchWindow(app.id, patch)}
              >
                {renderApp(app.id)}
              </OsWindow>
            );
          })}

          {launcher && (
            <div className="launcher-overlay absolute inset-0 z-[90] flex items-end justify-center bg-black/40 p-6 pb-24" onClick={() => setLauncher(false)}>
              <div className="launcher-panel w-full max-w-2xl rounded-2xl border bg-card p-4" onClick={(e) => e.stopPropagation()}>
                <div className="mb-3 flex items-center gap-2 rounded-xl border px-3 py-2">
                  <Search className="h-4 w-4 opacity-60" />
                  <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search apps" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
                </div>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {filtered.map((app) => (
                    <button key={app.id} type="button" className="launcher-app" onClick={() => openApp(app.id)}>
                      <app.icon className="h-6 w-6" />
                      <span className="text-xs">{app.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="dock absolute bottom-3 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-1 rounded-2xl border bg-card/90 px-2 py-1.5 shadow-lg backdrop-blur">
            <button type="button" className="dock-btn" onClick={() => setLauncher((v) => !v)} aria-label="Launcher">
              <Grid2X2 className="h-5 w-5" />
            </button>
            {pinnedApps.map((id) => {
              const app = appById[id];
              if (!app) return null;
              return (
                <button key={id} type="button" className="dock-btn" onClick={() => dockAction(id)} aria-label={app.name}>
                  <app.icon className="h-5 w-5" />
                </button>
              );
            })}
            <button type="button" className="dock-btn" onClick={() => openApp("settings")} aria-label="Settings">
              <Settings className="h-5 w-5" />
            </button>
          </div>

          <div className="status-line absolute left-3 right-3 top-2 z-[70] flex items-center justify-between text-[11px] text-muted-foreground">
            <span className="truncate">{STATUSES[statusIdx]}</span>
            <span className="flex items-center gap-2">
              <Snowflake className="h-3.5 w-3.5 opacity-70" />
              <UserRound className="h-3.5 w-3.5" />
              {preferences.userName}
            </span>
          </div>
        </>
      )}
      {booting && <BootScreen onDone={() => setBooting(false)} />}
    </div>
  );
}
