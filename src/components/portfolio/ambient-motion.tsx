"use client";

import { useEffect } from "react";

/**
 * Performance guard: pauses any `.marquee-track` animation while its element
 * is outside the viewport (and resumes it when visible).
 *
 * Why: measured in headless Chromium, a single running CSS animation keeps
 * the compositor redrawing the whole frame at display refresh rate — on
 * modest hardware that costs a large fraction of a CPU core for motion the
 * user is not even looking at. Marquee is the only kept infinite animation;
 * this makes it free whenever it is offscreen.
 *
 * Re-scans the DOM on mutations because the paged router swaps sections
 * (and the Business ⇄ Developer flip swaps whole trees) without a reload.
 */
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
      document.querySelectorAll(".marquee-track").forEach((el) => {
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
