import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  Activity,
  Calculator,
  CalendarDays,
  Code2,
  FileText,
  Film,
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
import { SHELL_CSS, SHELL_STYLE_ID } from "./shell-styles";
import "./deka-cozy.css";

type AppDefinition = {
  id: AppId;
  name: string;
  description: string;
  icon: LucideIcon;
};

const APPS: AppDefinition[] = [
  { id: "browser", name: "Browser", description: "Hardened web channel", icon: Globe2 },
  { id: "movies", name: "Movies", description: "Films & streams", icon: Film },
  { id: "music", name: "Music", description: "Playlists & radio", icon: Music },
  { id: "notes", name: "Notes", description: "Local notes", icon: FileText },
  { id: "files", name: "Files", description: "On-device files", icon: FolderOpen },
  { id: "terminal", name: "Terminal", description: "Command interface", icon: TerminalSquare },
  { id: "calculator", name: "Calculator", description: "Local calculator", icon: Calculator },
  { id: "arcade", name: "Arcade", description: "Training modules", icon: Gamepad2 },
  { id: "goblin-clicker", name: "Core Clicker", description: "Idle production engine", icon: Activity },
  { id: "calendar", name: "Calendar", description: "Local calendar", icon: CalendarDays },
  { id: "gallery", name: "Gallery", description: "Image viewer", icon: Images },
  { id: "html-studio", name: "HTML Studio", description: "Edit and preview HTML", icon: Code2 },
  { id: "game-library", name: "Game Library", description: "Sandboxed HTML games", icon: Gamepad2 },
  { id: "theme-workshop", name: "Theme Workshop", description: "Appearance", icon: Palette },
  { id: "system-monitor", name: "System Monitor", description: "Session diagnostics", icon: Activity },
  { id: "settings", name: "Settings", description: "System settings", icon: Settings },
];

const DESKTOP_ICONS: AppId[] = [
  "browser",
  "movies",
  "music",
  "files",
  "notes",
  "terminal",
  "arcade",
  "settings",
];

const DOCK_APPS: AppId[] = [
  "browser",
  "movies",
  "music",
  "files",
  "notes",
  "terminal",
];

const STATUSES = [
  "Systems steady",
  "Channel online",
  "Focus mode",
  "Session secured",
  "Quiet power",
  "DEKA online",
  "Hard shell · soft light",
  "Ready",
] as const;

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 5) % 100}%`,
  delay: `${(i % 10) * 0.55}s`,
  duration: `${10 + (i % 6) * 1.6}s`,
  size: `${2 + (i % 3)}px`,
  opacity: 0.4 + (i % 4) * 0.12,
}));

function makeInitialWindows(): Record<AppId, DesktopWindow> {
  const base: Record<AppId, DesktopWindow> = {} as Record<AppId, DesktopWindow>;
  const layout: Array<[AppId, number, number, number, number]> = [
    ["browser", 140, 36, 980, 640],
    ["movies", 90, 48, 920, 620],
    ["music", 280, 80, 560, 460],
    ["notes", 200, 64, 720, 540],
    ["files", 230, 72, 780, 560],
    ["terminal", 260, 90, 700, 460],
    ["calculator", 360, 60, 360, 520],
    ["settings", 220, 50, 720, 600],
    ["arcade", 170, 44, 780, 580],
    ["goblin-clicker", 120, 30, 900, 680],
    ["calendar", 240, 60, 560, 560],
    ["gallery", 150, 40, 860, 620],
    ["html-studio", 190, 52, 820, 600],
    ["game-library", 160, 48, 840, 600],
    ["theme-workshop", 250, 70, 660, 520],
    ["system-monitor", 300, 90, 560, 480],
  ];
  for (const [id, x, y, width, height] of layout) {
    base[id] = {
      id,
      x,
      y,
      width,
      height,
      z: 10,
      open: false,
      minimized: false,
      maximized: false,
    };
  }
  return base;
}

function BootScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 1200);
    return () => window.clearTimeout(t);
  }, [onDone]);

  return (
    <div className="deka-boot fixed inset-0 z-[200] grid place-items-center text-foreground">
      <div className="text-center">
        <p className="deka-boot-logo">DEKA</p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.35em] text-muted-foreground">
          Booting shell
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

export function DekaOS() {
  const [booting, setBooting] = useState(true);
  const [windows, setWindows] = useState<Record<AppId, DesktopWindow>>(makeInitialWindows);
  const [activeApp, setActiveApp] = useState<AppId | null>(null);
  const [launcher, setLauncher] = useState(false);
  const [query, setQuery] = useState("");
  const [statusIdx, setStatusIdx] = useState(0);
  const [preferences, setPreferences] = useState<DekaPreferences>(DEFAULT_PREFERENCES);
  const zCounter = useRef(30);
  const clock = useClock();

  // Inject shell CSS once (avoids side-import crash on Lovable)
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

  useEffect(() => {
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    } catch {
      /* ignore */
    }
  }, [preferences]);

  useEffect(() => {
    const id = window.setInterval(
      () => setStatusIdx((i) => (i + 1) % STATUSES.length),
      9000,
    );
    return () => window.clearInterval(id);
  }, []);

  const appById = useMemo(
    () => Object.fromEntries(APPS.map((a) => [a.id, a])) as Record<AppId, AppDefinition>,
    [],
  );

  const nextZ = useCallback(() => {
    zCounter.current += 1;
    return zCounter.current;
  }, []);

  const openApp = useCallback(
    (id: AppId) => {
      setWindows((w) => ({
        ...w,
        [id]: { ...w[id], open: true, minimized: false, z: nextZ() },
      }));
      setActiveApp(id);
      setLauncher(false);
      setQuery("");
    },
    [nextZ],
  );

  const focusApp = useCallback(
    (id: AppId) => {
      setWindows((w) => ({
        ...w,
        [id]: { ...w[id], z: nextZ(), minimized: false },
      }));
      setActiveApp(id);
    },
    [nextZ],
  );

  const closeApp = useCallback((id: AppId) => {
    setWindows((w) => ({ ...w, [id]: { ...w[id], open: false } }));
    setActiveApp((cur) => (cur === id ? null : cur));
  }, []);

  const patchWindow = useCallback((id: AppId, patch: Partial<DesktopWindow>) => {
    setWindows((w) => ({ ...w, [id]: { ...w[id], ...patch } }));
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
    return APPS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q),
    );
  }, [query]);

  const openList = useMemo(
    () => APPS.filter((a) => windows[a.id]?.open),
    [windows],
  );

  const renderApp = (id: AppId) => {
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
        return (
          <SettingsApp
            preferences={preferences}
            userName={preferences.userName}
            onChange={setPreferences}
          />
        );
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
          {/* Menubar */}
          <header className="deka-menubar">
            <span className="deka-menubar-brand">DEKA</span>
            <button type="button" className="deka-menubar-item" onClick={() => setLauncher(true)}>
              Apps
            </button>
            <button type="button" className="deka-menubar-item" onClick={() => openApp("settings")}>
              System
            </button>
            <div className="deka-menubar-right">
              <span className="hidden sm:inline truncate max-w-[14rem] opacity-80">
                {STATUSES[statusIdx]}
              </span>
              <span className="deka-menubar-clock">{clock}</span>
              <span className="deka-menubar-user">{preferences.userName}</span>
            </div>
          </header>

          {/* Workspace */}
          <div className="deka-workspace">
            <div className="deka-desktop-icons">
              {DESKTOP_ICONS.map((id) => {
                const app = appById[id];
                if (!app) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className="desktop-icon"
                    onClick={() => openApp(id)}
                    onDoubleClick={() => openApp(id)}
                  >
                    <span className="icon-tile">
                      <app.icon className="h-5 w-5" />
                    </span>
                    <span>{app.name}</span>
                  </button>
                );
              })}
            </div>

            {openList.map((app) => {
              const win = windows[app.id];
              if (!win) return null;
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
          </div>

          {/* Launcher */}
          {launcher && (
            <div
              className="deka-launcher-overlay"
              onClick={() => setLauncher(false)}
              role="presentation"
            >
              <div
                className="deka-launcher-panel"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-label="App launcher"
              >
                <div className="deka-launcher-search">
                  <Search className="h-4 w-4 opacity-60" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search apps"
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    autoFocus
                  />
                </div>
                <div className="deka-launcher-grid">
                  {filtered.map((app) => (
                    <button
                      key={app.id}
                      type="button"
                      className="deka-launcher-app"
                      onClick={() => openApp(app.id)}
                    >
                      <span className="app-tile">
                        <app.icon className="h-5 w-5" />
                      </span>
                      <span>{app.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Dock / Taskbar */}
          <nav className="deka-taskbar" aria-label="Dock">
            <button
              type="button"
              className="deka-taskbar-btn"
              onClick={() => setLauncher((v) => !v)}
              aria-label="Launcher"
              data-active={launcher ? "1" : "0"}
            >
              <Grid2X2 className="h-5 w-5" />
            </button>
            <span className="deka-taskbar-sep" aria-hidden="true" />
            {DOCK_APPS.map((id) => {
              const app = appById[id];
              if (!app) return null;
              const win = windows[id];
              const isOpen = !!win?.open;
              const isActive = activeApp === id && isOpen && !win?.minimized;
              return (
                <button
                  key={id}
                  type="button"
                  className="deka-taskbar-btn"
                  onClick={() => dockAction(id)}
                  aria-label={app.name}
                  data-open={isOpen ? "1" : "0"}
                  data-active={isActive ? "1" : "0"}
                >
                  <app.icon className="h-5 w-5" />
                  <span className="deka-taskbar-dot" />
                </button>
              );
            })}
            <span className="deka-taskbar-sep" aria-hidden="true" />
            <button
              type="button"
              className="deka-taskbar-btn"
              onClick={() => openApp("settings")}
              aria-label="Settings"
              data-open={windows.settings?.open ? "1" : "0"}
              data-active={activeApp === "settings" ? "1" : "0"}
            >
              <Settings className="h-5 w-5" />
              <span className="deka-taskbar-dot" />
            </button>
          </nav>
        </>
      )}

      {booting && <BootScreen onDone={() => setBooting(false)} />}
    </div>
  );
}
