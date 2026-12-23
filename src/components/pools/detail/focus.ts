export const PANEL_ID = "liquidity-panel";

/** Brings the action panel into view and moves focus to it, after the tab switch renders. */
export function focusPanel() {
  window.requestAnimationFrame(() => {
    const panel = document.getElementById(PANEL_ID);
    if (!panel) return;
    panel.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    panel.focus({ preventScroll: true });
  });
}
