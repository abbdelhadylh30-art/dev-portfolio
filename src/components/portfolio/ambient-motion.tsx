"use client";

import { useEffect } from "react";

/**
 * Performance guard: pauses ambient infinite animations while their element
 * is outside the viewport (and resumes it when visible).
 *
 * Why: measured in headless Chromium, a single running CSS animation keeps
 * the compositor redrawing the whole frame at display refresh rate — on
 * modest hardware that costs a large fraction of a CPU core for motion the
 * user is not even looking at. These loops are all compositor-safe
 * (transform/opacity), but the hero alone runs ~8 of them, so the
 * compositor never got to sleep at idle. Pausing each while offscreen makes
 * idle pages genuinely idle.
 *
 * Scope: element-level animations only — inline styles cannot reach
 * ::before/::after, so the pseudo-driven loops (.status-pulse::after,
 * .aurora-bg::before/::after, .halo-pulse::before) stay always-on. They are
 * individually negligible (a 2px dot, ≤0.22-opacity background washes, one
 * FAB ring) and the heavy hitters below are the ones this guard exists for.
 *
 * Covered classes (compositor-safe transforms/opacity in globals.css):
 *   .marquee-track    — skill/ticker marquee
 *   .float-y / .float-a / .float-b / .float-c — ambient drift orbs
 *   .pulse-slow       — pulsing glow orbs
 *   .avatar-ring-spin — avatar gradient ring
 *
 * Re-scans the DOM on mutations because the paged router swaps sections
 * (and the Business ⇄ Developer flip swaps whole trees) without a reload.
 */

const AMBIENT_SELECTOR = [
  ".marquee-track",
  ".float-y",
  ".float-a",
  ".float-b",
  ".float-c",
  ".pulse-slow",
  ".avatar-ring-spin",
].join(", ");

export function AmbientMotionPause() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          el.style.animationPlayState = entry.isIntersecting
            ? "running"
            : "paused";
        }
      },
      { rootMargin: "80px" }
    );

    const observed = new WeakSet<Element>();
    const scan = () => {
      document.querySelectorAll(AMBIENT_SELECTOR).forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);
        io.observe(el);
      });
    };

    scan();
    let queued = 0;
    const mo = new MutationObserver(() => {
      // Debounce bursts of mutations from view flips / page switches.
      if (queued) return;
      queued = window.setTimeout(() => {
        queued = 0;
        scan();
      }, 200) as unknown as number;
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      if (queued) window.clearTimeout(queued);
    };
  }, []);

  return null;
}
