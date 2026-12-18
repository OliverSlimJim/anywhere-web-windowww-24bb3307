export const SHELL_STYLE_ID = "deka-shell-style";
export const SHELL_CSS = `
/* ===== DEKA OS visual system v2 ===== */
.deka-os{--deka-glass:color-mix(in oklab,var(--card) 70%,transparent);--deka-glass-strong:color-mix(in oklab,var(--card) 88%,transparent);--deka-line:oklch(1 0 0 / 0.1);--deka-line-soft:oklch(1 0 0 / 0.06);--deka-shadow:0 18px 50px oklch(0 0 0 / 0.45);--deka-radius:16px;color:var(--foreground)}
.deka-wallpaper{position:absolute;z-index:0;inset:0;pointer-events:none}
.wallpaper-aurora .deka-wallpaper{background:radial-gradient(ellipse 80% 60% at 12% 18%,oklch(0.55 0.2 25 / 0.35),transparent 55%),radial-gradient(ellipse 70% 50% at 88% 82%,oklch(0.45 0.14 200 / 0.28),transparent 50%),radial-gradient(circle at 50% 40%,oklch(0.35 0.08 280 / 0.2),transparent 60%),linear-gradient(160deg,oklch(0.09 0.04 270),oklch(0.07 0.03 20) 50%,oklch(0.1 0.04 180))}
.wallpaper-grid .deka-wallpaper{background-color:oklch(0.08 0.03 260);background-image:linear-gradient(oklch(1 0 0 / 0.04) 1px,transparent 1px),linear-gradient(90deg,oklch(1 0 0 / 0.04) 1px,transparent 1px),radial-gradient(ellipse at 50% 0%,oklch(0.45 0.14 25 / 0.25),transparent 55%);background-size:32px 32px,32px 32px,auto}
.wallpaper-solstice .deka-wallpaper{background:radial-gradient(ellipse 100% 70% at 50% 110%,oklch(0.65 0.16 70 / 0.4),transparent 55%),radial-gradient(ellipse at 20% 20%,oklch(0.4 0.12 150 / 0.25),transparent 45%),linear-gradient(180deg,oklch(0.08 0.03 250),oklch(0.1 0.04 40))}
.wallpaper-hearth .deka-wallpaper{background:radial-gradient(ellipse 95% 55% at 50% 110%,oklch(0.58 0.2 45 / 0.5),transparent 58%),radial-gradient(ellipse at 15% 10%,oklch(0.4 0.12 145 / 0.25),transparent 40%),radial-gradient(ellipse at 90% 20%,oklch(0.45 0.14 25 / 0.2),transparent 40%),linear-gradient(165deg,oklch(0.1 0.03 35),oklch(0.07 0.025 25) 50%,oklch(0.08 0.03 145))}
.theme-yule{--background:oklch(0.11 0.025 30);--card:oklch(0.16 0.03 35 / 0.94);--primary:oklch(0.64 0.2 25);--primary-foreground:oklch(0.98 0.01 80);--secondary:oklch(0.19 0.025 40);--muted:oklch(0.17 0.02 35);--muted-foreground:oklch(0.78 0.03 70);--border:oklch(0.34 0.04 40 / 0.55);--foreground:oklch(0.95 0.015 80)}
.theme-swatch-yule{background:linear-gradient(135deg,oklch(0.42 0.12 145),oklch(0.55 0.18 25) 55%,oklch(0.72 0.12 70))}
.settings-wallpaper-preview.wallpaper-hearth{background:radial-gradient(ellipse at 50% 100%,oklch(0.55 0.18 45 / 0.5),transparent 55%),linear-gradient(165deg,oklch(0.14 0.03 40),oklch(0.1 0.03 25))}
.deka-workspace{position:absolute;inset:36px 0 72px;z-index:5;overflow:hidden}
.deka-menubar{position:absolute;top:0;left:0;right:0;z-index:90;height:36px;display:flex;align-items:center;gap:14px;padding:0 16px;background:linear-gradient(180deg,oklch(1 0 0 / 0.08),oklch(1 0 0 / 0.02)),var(--deka-glass);backdrop-filter:blur(28px) saturate(1.35);border-bottom:1px solid var(--deka-line-soft);font-size:12px;color:var(--foreground);user-select:none}
.deka-menubar-brand{display:inline-flex;align-items:center;gap:8px;font-weight:800;letter-spacing:0.08em;font-size:11px}
.deka-menubar-brand::before{content:"";width:8px;height:8px;border-radius:999px;background:var(--primary);box-shadow:0 0 12px color-mix(in oklab,var(--primary) 70%,transparent)}
.deka-menubar-item{color:var(--muted-foreground);padding:4px 6px;border-radius:6px;transition:background .12s,color .12s}
.deka-menubar-item:hover{background:oklch(1 0 0 / 0.08);color:var(--foreground)}
.deka-menubar-right{margin-left:auto;display:flex;align-items:center;gap:12px;color:var(--muted-foreground)}
.deka-menubar-clock{font-variant-numeric:tabular-nums;font-size:12px;font-weight:500;color:var(--foreground)}
.deka-menubar-user{max-width:8rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:3px 10px;border-radius:999px;background:oklch(1 0 0 / 0.06);border:1px solid var(--deka-line-soft);color:var(--foreground);font-size:11px}
.deka-desktop-icons{position:absolute;top:12px;left:12px;z-index:6;display:grid;grid-template-columns:repeat(1,88px);gap:8px}
.deka-desktop-icons .desktop-icon{display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 8px;border-radius:14px;border:1px solid transparent;color:oklch(0.97 0.01 80);font-size:11px;line-height:1.2;text-align:center;background:transparent;transition:background .15s,border-color .15s,transform .15s}
.deka-desktop-icons .desktop-icon:hover{background:oklch(1 0 0 / 0.1);border-color:oklch(1 0 0 / 0.12);transform:translateY(-1px)}
.deka-desktop-icons .desktop-icon .icon-tile{display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:linear-gradient(145deg,oklch(1 0 0 / 0.14),oklch(1 0 0 / 0.04));border:1px solid oklch(1 0 0 / 0.12);box-shadow:0 8px 20px oklch(0 0 0 / 0.25),inset 0 1px 0 oklch(1 0 0 / 0.12);color:var(--primary)}
.deka-desktop-icons .desktop-icon span:last-child{max-width:80px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 1px 4px oklch(0 0 0 / 0.65)}
.deka-taskbar{position:absolute;left:50%;bottom:12px;z-index:95;transform:translateX(-50%);display:flex;align-items:center;gap:6px;padding:8px 10px;border-radius:22px;border:1px solid var(--deka-line);background:linear-gradient(180deg,oklch(1 0 0 / 0.1),oklch(1 0 0 / 0.03)),var(--deka-glass-strong);backdrop-filter:blur(30px) saturate(1.4);box-shadow:var(--deka-shadow),inset 0 1px 0 oklch(1 0 0 / 0.12)}
.deka-taskbar-btn{position:relative;display:grid;place-items:center;width:48px;height:48px;border-radius:16px;color:var(--foreground);transition:transform .15s cubic-bezier(.2,.8,.2,1),background .15s,box-shadow .15s}
.deka-taskbar-btn:hover{background:oklch(1 0 0 / 0.12);transform:translateY(-4px) scale(1.05)}
.deka-taskbar-btn[data-active="1"]{background:color-mix(in oklab,var(--primary) 22%,transparent);box-shadow:0 0 0 1px color-mix(in oklab,var(--primary) 35%,transparent),0 8px 24px color-mix(in oklab,var(--primary) 25%,transparent)}
.deka-taskbar-dot{position:absolute;bottom:4px;left:50%;width:5px;height:5px;border-radius:999px;background:var(--primary);transform:translateX(-50%) scale(0);opacity:0;transition:transform .15s,opacity .15s;box-shadow:0 0 8px color-mix(in oklab,var(--primary) 60%,transparent)}
.deka-taskbar-btn[data-open="1"] .deka-taskbar-dot{opacity:1;transform:translateX(-50%) scale(1)}
.deka-taskbar-sep{width:1px;height:32px;margin:0 4px;background:oklch(1 0 0 / 0.14)}
.deka-workspace .os-window{position:absolute;display:flex;flex-direction:column;overflow:hidden;min-width:300px;min-height:220px;border-radius:14px;border:1px solid oklch(1 0 0 / 0.14);background:color-mix(in oklab,var(--card) var(--deka-window-opacity,94%),transparent);backdrop-filter:blur(24px) saturate(1.25);box-shadow:0 24px 64px oklch(0 0 0 / 0.55),0 0 0 1px oklch(0 0 0 / 0.2);contain:layout style;animation:deka-win-in .18s cubic-bezier(.2,.8,.2,1)}
@keyframes deka-win-in{from{opacity:0;transform:scale(.97) translateY(6px)}to{opacity:1;transform:none}}
.deka-workspace .os-window-active{border-color:oklch(1 0 0 / 0.2);box-shadow:0 28px 80px oklch(0 0 0 / 0.6),0 0 0 1px color-mix(in oklab,var(--primary) 25%,transparent)}
.deka-workspace .os-window-dragging{opacity:.94;transition:none}
.deka-workspace .os-titlebar{display:grid;grid-template-columns:84px 1fr 84px;align-items:center;min-height:40px;padding:0 12px;border-bottom:1px solid var(--deka-line-soft);cursor:grab;user-select:none;touch-action:none;background:linear-gradient(180deg,oklch(1 0 0 / 0.06),transparent),color-mix(in oklab,var(--card) 92%,var(--background))}
.deka-workspace .os-titlebar:active{cursor:grabbing}
.deka-workspace .os-traffic{display:flex;align-items:center;gap:8px}
.deka-workspace .os-tl{width:12px;height:12px;border-radius:999px;border:0;padding:0;cursor:pointer;box-shadow:inset 0 0 0 0.5px oklch(0 0 0 / 0.2)}
.deka-workspace .os-tl-close{background:#ff5f57}
.deka-workspace .os-tl-min{background:#febc2e}
.deka-workspace .os-tl-max{background:#28c840}
.deka-workspace .os-tl:hover{filter:brightness(1.1) saturate(1.05)}
.deka-workspace .os-title-center{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;font-size:12px;font-weight:600;letter-spacing:.01em;color:var(--foreground)}
.deka-workspace .os-window-body{min-height:0;flex:1;overflow:hidden;background:var(--background)}
.deka-workspace .os-resize-handle{position:absolute;right:0;bottom:0;width:18px;height:18px;cursor:nwse-resize;border:0;background:transparent;touch-action:none}
.deka-workspace .os-resize-handle::after{content:"";position:absolute;right:5px;bottom:5px;width:8px;height:8px;border-right:2px solid var(--muted-foreground);border-bottom:2px solid var(--muted-foreground);opacity:.4}
.deka-launcher-overlay{position:absolute;inset:0;z-index:100;display:flex;align-items:flex-end;justify-content:center;padding:24px 24px 92px;background:oklch(0 0 0 / 0.45);backdrop-filter:blur(10px)}
.deka-launcher-panel{width:min(680px,100%);border-radius:24px;border:1px solid var(--deka-line);background:linear-gradient(180deg,oklch(1 0 0 / 0.08),transparent),var(--deka-glass-strong);backdrop-filter:blur(28px);padding:18px;box-shadow:0 30px 90px oklch(0 0 0 / 0.55)}
.deka-launcher-search{display:flex;align-items:center;gap:10px;border-radius:14px;border:1px solid var(--border);padding:12px 14px;margin-bottom:14px;background:oklch(0 0 0 / 0.25)}
.deka-launcher-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.deka-launcher-app{display:flex;flex-direction:column;align-items:center;gap:10px;padding:16px 10px;border-radius:16px;border:1px solid transparent;font-size:11px;font-weight:500;color:var(--foreground);transition:background .12s,border-color .12s,transform .12s}
.deka-launcher-app:hover{background:oklch(1 0 0 / 0.1);border-color:oklch(1 0 0 / 0.1);transform:translateY(-2px)}
.deka-launcher-app .app-tile{display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:color-mix(in oklab,var(--primary) 18%,transparent);color:var(--primary);border:1px solid color-mix(in oklab,var(--primary) 25%,transparent)}
@media (max-width:640px){.deka-launcher-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.deka-boot{background:radial-gradient(ellipse at 50% 40%,color-mix(in oklab,var(--primary) 18%,transparent),transparent 55%),var(--background)}
.deka-boot-logo{font-size:2.5rem;font-weight:800;letter-spacing:-0.03em}
.deka-boot-bar{margin:18px auto 0;width:120px;height:3px;border-radius:999px;background:oklch(1 0 0 / 0.08);overflow:hidden}
.deka-boot-bar > span{display:block;height:100%;width:40%;border-radius:inherit;background:var(--primary);animation:deka-boot-slide 1s ease-in-out infinite}
@keyframes deka-boot-slide{0%{transform:translateX(-100%)}100%{transform:translateX(280%)}}
`;
