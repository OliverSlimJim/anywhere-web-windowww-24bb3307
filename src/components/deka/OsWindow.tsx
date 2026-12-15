import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { type LucideIcon } from "lucide-react";

import type { AppId } from "./os-config";

export type DesktopWindow = {
  id: AppId;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
};

type Gesture = {
  kind: "drag" | "resize";
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  originW: number;
  originH: number;
};

/**
 * Window chrome: drag/resize update the DOM directly during the gesture,
 * then commit once on pointer-up. Avoids re-rendering the whole OS every move.
 */
export function OsWindow({
  state,
  title,
  icon: Icon,
  active,
  onFocus,
  onChange,
  onClose,
  children,
}: {
  state: DesktopWindow;
  title: string;
  icon: LucideIcon;
  active: boolean;
  onFocus: () => void;
  onChange: (patch: Partial<DesktopWindow>) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const frameRef = useRef<HTMLElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const live = useRef({ x: state.x, y: state.y, w: state.width, h: state.height });

  // Keep live geometry in sync when React state changes (maximize, restore, etc.)
  useEffect(() => {
    if (gesture.current) return;
    live.current = { x: state.x, y: state.y, w: state.width, h: state.height };
    const el = frameRef.current;
    if (!el || state.maximized || state.minimized) return;
    el.style.left = `${state.x}px`;
    el.style.top = `${state.y}px`;
    el.style.width = `${state.width}px`;
    el.style.height = `${state.height}px`;
  }, [state.x, state.y, state.width, state.height, state.maximized, state.minimized]);

  const desktopBounds = () => {
    const desktop = frameRef.current?.parentElement;
    return {
      width: desktop?.clientWidth ?? window.innerWidth,
      height: desktop?.clientHeight ?? Math.max(320, window.innerHeight - 96),
    };
  };

  const begin = (kind: Gesture["kind"], event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || state.maximized) return;
    if (kind === "drag" && (event.target as HTMLElement).closest("button")) return;
    onFocus();
    gesture.current = {
      kind,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: live.current.x,
      originY: live.current.y,
      originW: live.current.w,
      originH: live.current.h,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    frameRef.current?.classList.add("os-window-dragging");
  };

  const move = (event: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    const el = frameRef.current;
    if (!g || g.pointerId !== event.pointerId || !el) return;
    const { width: dw, height: dh } = desktopBounds();
    const dx = event.clientX - g.startX;
    const dy = event.clientY - g.startY;

    if (g.kind === "drag") {
      const x = Math.min(dw - 120, Math.max(-g.originW + 120, g.originX + dx));
      const y = Math.min(dh - 40, Math.max(0, g.originY + dy));
      live.current.x = x;
      live.current.y = y;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      return;
    }

    const w = Math.min(Math.max(320, g.originW + dx), Math.max(320, dw - g.originX - 4));
    const h = Math.min(Math.max(240, g.originH + dy), Math.max(240, dh - g.originY - 4));
    live.current.w = w;
    live.current.h = h;
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
  };

  const end = (event: PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    frameRef.current?.classList.remove("os-window-dragging");
    gesture.current = null;

    const { width: dw, height: dh } = desktopBounds();
    let { x, y, w, h } = live.current;

    // Edge snap (Windows-like)
    if (g.kind === "drag") {
      if (x <= 12) {
        x = 6;
        y = 6;
        w = Math.max(320, Math.floor(dw / 2) - 10);
        h = dh - 12;
      } else if (x + w >= dw - 12) {
        x = Math.floor(dw / 2) + 4;
        y = 6;
        w = Math.max(320, Math.floor(dw / 2) - 10);
        h = dh - 12;
      } else if (y <= 4) {
        onChange({ maximized: true, x, y, width: w, height: h });
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        return;
      }
    }

    live.current = { x, y, w, h };
    onChange({ x, y, width: w, height: h, maximized: false });

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  if (state.minimized) return null;

  const style = state.maximized
    ? { left: 6, top: 6, width: "calc(100% - 12px)", height: "calc(100% - 12px)", zIndex: state.z }
    : {
        left: state.x,
        top: state.y,
        width: state.width,
        height: state.height,
        zIndex: state.z,
      };

  return (
    <section
      ref={frameRef}
      aria-label={`${title} window`}
      data-active={active ? "1" : "0"}
      className={`os-window ${active ? "os-window-active" : ""} ${state.maximized ? "os-window-maximized" : ""}`}
      style={style}
      onPointerDownCapture={onFocus}
    >
      <header
        className="os-titlebar"
        onPointerDown={(event) => begin("drag", event)}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onDoubleClick={() => onChange({ maximized: !state.maximized })}
      >
        {/* macOS-style traffic lights */}
        <div className="os-traffic" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" className="os-tl os-tl-close" aria-label={`Close ${title}`} onClick={onClose} />
          <button
            type="button"
            className="os-tl os-tl-min"
            aria-label={`Minimize ${title}`}
            onClick={() => onChange({ minimized: true })}
          />
          <button
            type="button"
            className="os-tl os-tl-max"
            aria-label={state.maximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={() => onChange({ maximized: !state.maximized })}
          />
        </div>

        <div className="os-title-center">
          <Icon className="h-3.5 w-3.5 shrink-0 opacity-70" />
          <span className="truncate">{title}</span>
        </div>

        <div className="os-title-spacer" aria-hidden="true" />
      </header>

      <div className="os-window-body">{children}</div>

      {!state.maximized && (
        <button
          type="button"
          className="os-resize-handle"
          aria-label={`Resize ${title}`}
          onPointerDown={(event) => {
            event.stopPropagation();
            begin("resize", event);
          }}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
      )}
    </section>
  );
}
