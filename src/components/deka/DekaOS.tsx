import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
  TerminalSquare,
  Wifi,
  BatteryMedium,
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

const SHELL_STYLE_ID = "deka-shell-style";
const SHELL_CSS = `
.deka-wallpaper{position:absolute;z-index:0;inset:0;pointer-events:none}
.wallpaper-aurora .deka-wallpaper{background:radial-gradient(ellipse at 16% 16%,oklch(0.58 0.17 25 / 0.24),transparent 42%),radial-gradient(ellipse at 82% 78%,oklch(0.48 0.13 155 / 0.18),transparent 45%),linear-gradient(135deg,oklch(0.10 0.035 260),oklch(0.075 0.025 25) 58%,oklch(0.10 0.04 155))}
.wallpaper-grid .deka-wallpaper{background-image:linear-gradient(oklch(0.8 0.04 80 / 0.045) 1px,transparent 1px),linear-gradient(90deg,oklch(0.8 0.04 80 / 0.045) 1px,transparent 1px),radial-gradient(ellipse at 50% 30%,oklch(0.6 0.16 25 / 0.18),transparent 60%),linear-gradient(135deg,oklch(0.10 0.035 260),oklch(0.075 0.025 25));background-size:28px 28px,28px 28px,auto,auto}
.wallpaper-solstice .deka-wallpaper{background:radial-gradient(ellipse at 50% 110%,oklch(0.62 0.15 75 / 0.28),transparent 55%),radial-gradient(ellipse at 80% 10%,oklch(0.5 0.15 155 / 0.2),transparent 45%),linear-gradient(145deg,oklch(0.09 0.035 250),oklch(0.08 0.025 25))}
.wallpaper-hearth .deka-wallpaper{background:radial-gradient(ellipse 90% 55% at 50% 108%,oklch(0.55 0.18 45 / 0.45),transparent 58%),radial-gradient(ellipse at 18% 12%,oklch(0.42 0.12 145 / 0.22),transparent 42%),radial-gradient(ellipse at 88% 18%,oklch(0.5 0.14 25 / 0.18),transparent 40%),linear-gradient(165deg,oklch(0.11 0.03 40),oklch(0.08 0.025 25) 45%,oklch(0.07 0.03 145))}
.theme-yule{--background:oklch(0.12 0.03 30);--card:oklch(0.17 0.035 35 / 0.92);--primary:oklch(0.62 0.19 25);--primary-foreground:oklch(0.98 0.01 80);--secondary:oklch(0.2 0.03 40);--muted:oklch(0.18 0.025 35);--muted-foreground:oklch(0.78 0.03 70);--border:oklch(0.35 0.05 40 / 0.55);--foreground:oklch(0.94 0.02 80)}
.theme-swatch-yule{background:linear-gradient(135deg,oklch(0.45 0.14 145),oklch(0.55 0.18 25) 55%,oklch(0.7 0.12 70))}
.settings-wallpaper-preview.wallpaper-hearth{background:radial-gradient(ellipse at 50% 100%,oklch(0.55 0.18 45 / 0.5),transparent 55%),linear-gradient(165deg,oklch(0.14 0.03 40),oklch(0.1 0.03 25))}
.deka-workspace{position:absolute;inset:32px 0 64px;z-index:5;overflow:hidden}
.deka-menubar{position:absolute;top:0;left:0;right:0;z-index:90;height:32px;display:flex;align-items:center;gap:12px;padding:0 14px;background:color-mix(in oklab, var(--card) 72%, transparent);backdrop-filter:blur(22px) saturate(1.2);border-bottom:1px solid oklch(1 0 0 / 0.06);font-size:12px;color:var(--foreground);user-select:none}
.deka-menubar-brand{font-weight:700;letter-spacing:0.04em}
.deka-menubar-right{margin-left:auto;display:flex;align-items:center;gap:10px;color:var(--muted-foreground)}
.deka-menubar-clock{font-variant-numeric:tabular-nums;font-size:12px;color:var(--foreground)}
.deka-desktop-icons{position:absolute;top:10px;left:10px;z-index:6;display:grid;grid-template-columns:repeat(1,76px);gap:6px}
.deka-desktop-icons .desktop-icon{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px;border-radius:12px;border:1px solid transparent;color:oklch(0.96 0.01 80);font-size:10px;line-height:1.2;text-align:center;background:transparent}
.deka-desktop-icons .desktop-icon:hover{background:oklch(1 0 0 / 0.08);border-color:oklch(1 0 0 / 0.1)}
.deka-desktop-icons .desktop-icon span:last-child{max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 3px oklch(0 0 0 / 0.55)}
.deka-taskbar{position:absolute;left:50%;bottom:10px;z-index:95;transform:translateX(-50%);display:flex;align-items:center;gap:4px;padding:6px 8px;border-radius:18px;border:1px solid oklch(1 0 0 / 0.1);background:color-mix(in oklab, var(--card) 78%, transparent);backdrop-filter:blur(24px) saturate(1.25);box-shadow:0 12px 40px oklch(0 0 0 / 0.45), inset 0 1px 0 oklch(1 0 0 / 0.08)}
.deka-taskbar-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:14px;color:var(--foreground);transition:transform 120ms ease, background 120ms ease}
.deka-taskbar-btn:hover{background:oklch(1 0 0 / 0.1);transform:translateY(-2px)}
.deka-taskbar-btn[data-active="1"]{background:oklch(1 0 0 / 0.12)}
.deka-taskbar-dot{position:absolute;bottom:3px;left:50%;width:4px;height:4px;border-radius:999px;background:var(--primary);transform:translateX(-50%);opacity:0}
.deka-taskbar-btn[data-open="1"] .deka-taskbar-dot{opacity:1}
.deka-taskbar-sep{width:1px;height:28px;margin:0 4px;background:oklch(1 0 0 / 0.12)}
.deka-workspace .os-window{position:absolute;display:flex;flex-direction:column;overflow:hidden;min-width:300px;min-height:220px;border-radius:12px;border:1px solid oklch(1 0 0 / 0.12);background:color-mix(in oklab, var(--card) var(--deka-window-opacity, 92%), transparent);backdrop-filter:blur(20px) saturate(1.2);box-shadow:0 20px 60px oklch(0 0 0 / 0.5);contain:layout style}
.deka-workspace .os-window-active{border-color:oklch(1 0 0 / 0.18);box-shadow:0 24px 70px oklch(0 0 0 / 0.55),0 0 0 1px oklch(0.7 0.12 25 / 0.15)}
.deka-workspace .os-window-dragging{opacity:0.92;transition:none}
.deka-workspace .os-titlebar{display:grid;grid-template-columns:72px 1fr 72px;align-items:center;min-height:38px;padding:0 10px;border-bottom:1px solid oklch(1 0 0 / 0.06);cursor:grab;user-select:none;touch-action:none;background:color-mix(in oklab, var(--card) 90%, var(--background))}
.deka-workspace .os-titlebar:active{cursor:grabbing}
.deka-workspace .os-traffic{display:flex;align-items:center;gap:7px}
.deka-workspace .os-tl{width:12px;height:12px;border-radius:999px;border:0;padding:0;cursor:pointer;opacity:0.95}
.deka-workspace .os-tl-close{background:#ff5f57}
.deka-workspace .os-tl-min{background:#febc2e}
.deka-workspace .os-tl-max{background:#28c840}
.deka-workspace .os-tl:hover{filter:brightness(1.08)}
.deka-workspace .os-title-center{display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;font-size:12px;font-weight:600;color:var(--foreground)}
.deka-workspace .os-window-body{min-height:0;flex:1;overflow:hidden;background:var(--background)}
.deka-workspace .os-resize-handle{position:absolute;right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize;border:0;background:transparent;touch-action:none}
.deka-workspace .os-resize-handle::after{content:"";position:absolute;right:4px;bottom:4px;width:7px;height:7px;border-right:2px solid var(--muted-foreground);border-bottom:2px solid var(--muted-foreground);opacity:0.45}
.deka-launcher-overlay{position:absolute;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;padding:24px 24px 88px;background:oklch(0 0 0 / 0.4);backdrop-filter:blur(6px)}
.deka-launcher-panel{width:min(640px,100%);border-radius:20px;border:1px solid oklch(1 0 0 / 0.1);background:color-mix(in oklab, var(--card) 88%, transparent);backdrop-filter:blur(24px);padding:16px;box-shadow:0 24px 80px oklch(0 0 0 / 0.5)}
.deka-launcher-search{display:flex;align-items:center;gap:8px;border-radius:12px;border:1px solid var(--border);padding:10px 12px;margin-bottom:12px;background:var(--background)}
.deka-launcher-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.deka-launcher-app{display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px 8px;border-radius:14px;border:1px solid transparent;font-size:11px;color:var(--foreground)}
.deka-launcher-app:hover{background:oklch(1 0 0 / 0.08);border-color:oklch(1 0 0 / 0.08)}
@media (max-width:640px){.deka-launcher-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;

type AppDefinition = { id: AppId; name: string; description: string; icon: LucideIcon };

const APPS: AppDefinition[] = [
  { id: "movies", name: "Movies", description: "Archive films & streams", icon: Film },
  { id: "browser", name: "Browser", description: "Web channel", icon: Globe2 },
  { id: "notes", name: "Notes", description: "Local notes", icon: FileText },
  { id: "files", name: "Files", description: "On-device files", icon: FolderOpen },
  { id: "terminal", name: "Terminal", description: "Command interface", icon: TerminalSquare },
  { id: "calculator", name: "Calculator", description: "Local calculator", icon: Calculator },
  { id: "settings", name: "Settings", description: "System settings", icon: Settings },
  { id: "arcade", name: "Arcade", description: "Mini games", icon: Gamepad2 },
  { id: "goblin-clicker", name: "Core Clicker", description: "Idle engine", icon: Activity },
  { id: "music", name: "Music", description: "Local audio", icon: Music },
  { id: "calendar", name: "Calendar", description: "Local calendar", icon: CalendarDays },
  { id: "gallery", name: "Gallery", description: "Image viewer", icon: Images },
  { id: "html-studio", name: "HTML Studio", description: "Edit HTML", icon: Code2 },
  { id: "game-library", name: "Games", description: "HTML games", icon: Gamepad2 },
  { id: "theme-workshop", name: "Themes", description: "Appearance", icon: Palette },
  { id: "system-monitor", name: "Monitor", description: "Diagnostics", icon: Activity },
];

const DESKTOP_ICONS: AppId[] = ["browser", "movies", "files", "notes", "terminal", "settings"];
const PINNED: AppId[] = ["browser", "movies", "files", "notes", "terminal", "arcade"];

function buildInitialWindows(): Record<AppId, DesktopWindow> {
  const base: Partial<Record<AppId, DesktopWindow>> = {};
  let i = 0;
  for (const app of APPS) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    base[app.id] = {
      id: app.id,
      x: 48 + col * 28,
      y: 28 + row * 22,
      width: app.id === "calculator" ? 360 : app.id === "browser" || app.id === "movies" ? 900 : 720,
      height: app.id === "calculator" ? 520 : 560,
      z: 10 + i,
      open: false,
      minimized: false,
      maximized: false,
    };
    i += 1;
  }
  return base as Record<AppId, DesktopWindow>;
}

function formatClock(d: Date) {
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function BootScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 700);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed inset-0 z-[200] grid place-items-center bg-background text-foreground">
      <div className="text-center">
        <p className="font-display text-3xl font-bold tracking-tight">DEKA</p>
        <p className="mt-2 text-xs uppercase tracking-[0.28em] text-muted-foreground">Starting desktop</p>
      </div>
    </div>
  );
}

export function DekaOS() {
  const [booting, setBooting] = useState(true);
  const [windows, setWindows] = useState<Record<AppId, DesktopWindow>>(buildInitialWindows);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [launcher, setLauncher] = useState(false);
  const [query, setQuery] = useState("");
  const [preferences, setPreferences] = useState<DekaPreferences>(DEFAULT_PREFERENCES);
  const [now, setNow] = useState(() => new Date());
  const zCounter = useRef(40);

  useEffect(() => {
    try {
      if (typeof document === "undefined") return;
      if (!document.getElementById(SHELL_STYLE_ID)) {
        const el = document.createElement("style");
        el.id = SHELL_STYLE_ID;
        el.textContent = SHELL_CSS;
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
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!launcher) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLauncher(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [launcher]);

  const appById = useMemo(() => {
    const map = {} as Record<AppId, AppDefinition>;
    for (const a of APPS) map[a.id] = a;
    return map;
  }, []);

  const openList = useMemo(
    () => APPS.filter((a) => windows[a.id]?.open).map((a) => a.id),
    [windows],
  );

  const openApp = useCallback((id: AppId) => {
    zCounter.current += 1;
    const z = zCounter.current;
    setWindows((w) => {
      const prev = w[id] ?? buildInitialWindows()[id];
      if (!prev) return w;
      return { ...w, [id]: { ...prev, open: true, minimized: false, z } };
    });
    setActiveApp(id);
    setLauncher(false);
  }, []);

  const focusApp = useCallback((id: AppId) => {
    zCounter.current += 1;
    const z = zCounter.current;
    setWindows((w) => {
      const prev = w[id];
      if (!prev) return w;
      return { ...w, [id]: { ...prev, z, minimized: false } };
    });
    setActiveApp(id);
  }, []);

  const closeApp = useCallback((id: AppId) => {
    setWindows((w) => {
      const prev = w[id];
      if (!prev) return w;
      return { ...w, [id]: { ...prev, open: false, minimized: false } };
    });
    setActiveApp((cur) => (cur === id ? null : cur));
  }, []);

  const patchWindow = useCallback((id: AppId, patch: Partial<DesktopWindow>) => {
    setWindows((w) => {
      const prev = w[id];
      if (!prev) return w;
      return { ...w, [id]: { ...prev, ...patch } };
    });
  }, []);

  const dockAction = useCallback(
    (id: AppId) => {
      const state = windows[id];
      if (!state?.open) openApp(id);
      else if (state.minimized || activeApp !== id) focusApp(id);
      else patchWindow(id, { minimized: true });
    },
    [windows, activeApp, openApp, focusApp, patchWindow],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return APPS;
    return APPS.filter((a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
  }, [query]);

  const renderApp = (id: AppId): ReactNode => {
    switch (id) {
      case "browser":
        return <Browser />;
      case "notes":
        return <NotesApp />;
      case "files":
        return <FilesApp />;
      case "terminal":
        return <TerminalApp userName={preferences.userName} onOpenApp={openApp} />;
      case "calculator":
        return <CalculatorApp />;
      case "settings":
        return <SettingsApp preferences={preferences} userName={preferences.userName} onChange={setPreferences} />;
      case "arcade":
        return <ArcadeApp chaosMode={preferences.chaosMode} onSecret={() => undefined} />;
      case "goblin-clicker":
        return <GoblinClickerApp userName={preferences.userName} />;
      case "movies":
        return <MoviesApp />;
      case "music":
        return <MusicApp />;
      case "calendar":
        return <CalendarApp />;
      case "gallery":
        return <GalleryApp />;
      case "html-studio":
        return <HtmlStudioApp />;
      case "game-library":
        return <GameLibraryApp />;
      case "theme-workshop":
        return <ThemeWorkshopApp preferences={preferences} onChange={setPreferences} />;
      case "system-monitor":
        return <SystemMonitorApp />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`deka-os theme-${preferences.theme} accent-${preferences.accent} wallpaper-${preferences.wallpaper} relative h-full w-full overflow-hidden`}
      style={{ "--deka-window-opacity": `${preferences.windowOpacity}%` } as CSSProperties}
    >
      <div className="deka-wallpaper" aria-hidden="true" />

      {!booting && (
        <>
          <header className="deka-menubar">
            <span className="deka-menubar-brand">DEKA</span>
            <span className="hidden text-muted-foreground sm:inline">File</span>
            <span className="hidden text-muted-foreground sm:inline">Edit</span>
            <span className="hidden text-muted-foreground sm:inline">View</span>
            <span className="hidden text-muted-foreground sm:inline">Window</span>
            <div className="deka-menubar-right">
              <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
              <BatteryMedium className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="deka-menubar-clock">{formatClock(now)}</span>
              <span className="max-w-[8rem] truncate text-foreground">{preferences.userName}</span>
            </div>
          </header>

          <div className="deka-workspace">
            <div className="deka-desktop-icons">
              {DESKTOP_ICONS.map((id) => {
                const app = appById[id];
                if (!app) return null;
                return (
                  <button key={id} type="button" className="desktop-icon" onClick={() => openApp(id)}>
                    <app.icon className="h-7 w-7" />
                    <span>{app.name}</span>
                  </button>
                );
              })}
            </div>

            {openList.map((id) => {
              const app = appById[id];
              const win = windows[id];
              if (!app || !win) return null;
              return (
                <OsWindow
                  key={id}
                  title={app.name}
                  icon={app.icon}
                  state={win}
                  active={activeApp === id}
                  onFocus={() => focusApp(id)}
                  onClose={() => closeApp(id)}
                  onChange={(patch) => patchWindow(id, patch)}
                >
                  {renderApp(id)}
                </OsWindow>
              );
            })}
          </div>

          {launcher && (
            <div className="deka-launcher-overlay" onClick={() => setLauncher(false)}>
              <div className="deka-launcher-panel" onClick={(e) => e.stopPropagation()}>
                <div className="deka-launcher-search">
                  <Search className="h-4 w-4 opacity-60" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search apps"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                  />
                </div>
                <div className="deka-launcher-grid">
                  {filtered.map((app) => (
                    <button key={app.id} type="button" className="deka-launcher-app" onClick={() => openApp(app.id)}>
                      <app.icon className="h-6 w-6" />
                      <span>{app.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <nav className="deka-taskbar" aria-label="Dock">
            <button type="button" className="deka-taskbar-btn" onClick={() => setLauncher((v) => !v)} aria-label="Launchpad">
              <Grid2X2 className="h-5 w-5" />
            </button>
            <span className="deka-taskbar-sep" aria-hidden="true" />
            {PINNED.map((id) => {
              const app = appById[id];
              if (!app) return null;
              const win = windows[id];
              const open = !!win?.open;
              const active = activeApp === id && open && !win?.minimized;
              return (
                <button
                  key={id}
                  type="button"
                  className="deka-taskbar-btn"
                  data-open={open ? "1" : "0"}
                  data-active={active ? "1" : "0"}
                  onClick={() => dockAction(id)}
                  aria-label={app.name}
                >
                  <app.icon className="h-5 w-5" />
                  <span className="deka-taskbar-dot" />
                </button>
              );
            })}
            <span className="deka-taskbar-sep" aria-hidden="true" />
            <button type="button" className="deka-taskbar-btn" onClick={() => openApp("settings")} aria-label="Settings">
              <Settings className="h-5 w-5" />
            </button>
          </nav>
        </>
      )}

      {booting && <BootScreen onDone={() => setBooting(false)} />}
    </div>
  );
}
