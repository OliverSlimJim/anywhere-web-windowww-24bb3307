import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DekaOS } from "@/components/deka/DekaOS";

vi.mock("@/components/browser/Browser", () => ({ Browser: () => <div>Browser content</div> }));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});

describe("DEKA desktop windows", () => {
  it("opens, maximizes, restores, minimizes, reopens and closes an app", () => {
    vi.useFakeTimers();
    render(<DekaOS />);
    act(() => { vi.advanceTimersByTime(1200); });
    const dockButton = screen.getByLabelText("Browser", { exact: true });
    fireEvent.click(dockButton);
    const window = screen.getByRole("region", { name: "Browser window" });
    expect(window).toBeVisible();
    expect(within(window).getByText("Browser content")).toBeVisible();
    fireEvent.click(within(window).getByRole("button", { name: "Maximize Browser" }));
    expect(window).toHaveClass("os-window-maximized");
    fireEvent.click(within(window).getByRole("button", { name: "Restore Browser" }));
    expect(window).not.toHaveClass("os-window-maximized");
    fireEvent.click(within(window).getByRole("button", { name: "Minimize Browser" }));
    expect(window).not.toBeVisible();
    expect(within(window).getByText("Browser content")).toBeInTheDocument();
    fireEvent.click(dockButton);
    expect(window).toBeVisible();
    fireEvent.click(within(window).getByRole("button", { name: "Close Browser" }));
    expect(screen.queryByRole("region", { name: "Browser window" })).not.toBeInTheDocument();
  });
});