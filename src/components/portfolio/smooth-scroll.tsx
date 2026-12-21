"use client";

import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";

/**
 * ── SmoothScroll ─────────────────────────────────────────────────────
 * Lenis smooth scrolling for the whole document (root mode). This is the
 * "expensive" feel upgrade: wheel and trackpad scrolling glide with a
 * light lerp instead of stepping, while every other scroll consumer
 * (Framer Motion whileInView, ScrollProgress, IntersectionObserver,
 * position: sticky) keeps working — root mode still scrolls the window
 * natively, just with eased per-frame positions.
 *
 * Options:
 *  - lerp 0.1: the classic "expensive portfolio" glide — smooth but
 *    never laggy; snaps to the cursor within ~350ms.
 *  - autoRaf: Lenis drives its own rAF loop (no extra wiring).
 *  - respectReducedMotion: when the OS asks for reduced motion, Lenis
 *    disables smoothing entirely and scrolling is native — the
 *    accessibility contract the rest of the site already keeps.
 *  - anchors: OFF — the hash micro-router (#/work, #/services) owns
 *    hash changes; Lenis must not hijack them.
 *
 * Radix dialogs / cmdk palette mark their scrollable content with
 * `data-lenis-prevent` (see ui/dialog.tsx) so their inner scrollbars
 * scroll independently of the page.
 * ─────────────────────────────────────────────────────────────────────
 */
export function SmoothScroll({ children }: { children?: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        wheelMultiplier: 1,
        touchMultiplier: 1.2,
        autoRaf: true,
        respectReducedMotion: true,
        anchors: false,
      }}
    >
      {children}
    </ReactLenis>
  );
}
