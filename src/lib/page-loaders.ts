/**
 * Per-component chunk loaders for the paged portfolio.
 *
 * Why: every section used to be statically imported by `src/app/page.tsx`,
 * so the ENTIRE site (both views, all 16 sections) compiled into one shared
 * client chunk (~824 KB raw / ~230 KB gz) that every visitor parsed and
 * executed up front — the main reason the site felt slow on mobile.
 *
 * Now each section is split into its own chunk via `next/dynamic`. Only
 * the active page's chunks load at first paint; the rest are prefetched on
 * idle (see PortfolioShell) so page flips stay instant afterwards.
 *
 * The home entries stay statically imported in page.tsx — they ARE the
 * first paint and must not wait on a fetch.
 */

import type { ComponentType } from "react";

type SectionLoader = () => Promise<{ default: ComponentType }>;

/* ── Business (client) view sections ─────────────────────────────── */
export const clientPageLoaders: Record<string, SectionLoader> = {
  services: () =>
    import("@/components/portfolio/client-mode/services").then((m) => ({
      default: m.Services,
    })),
  results: () =>
    import("@/components/portfolio/client-mode/results").then((m) => ({
      default: m.Results,
    })),
  process: () =>
    import("@/components/portfolio/client-mode/client-process").then((m) => ({
      default: m.ClientProcess,
    })),
  pricing: () =>
    import("@/components/portfolio/client-mode/client-pricing").then((m) => ({
      default: m.ClientPricing,
    })),
  about: () =>
    import("@/components/portfolio/client-mode/about-lite").then((m) => ({
      default: m.AboutLite,
    })),
  faq: () =>
    import("@/components/portfolio/client-mode/trust-faq").then((m) => ({
      default: m.TrustFaq,
    })),
  contact: () =>
    import("@/components/portfolio/client-mode/client-contact").then((m) => ({
      default: m.ClientContact,
    })),
};

/* ── Developer view sections ─────────────────────────────────────── */
export const devPageLoaders: Record<string, SectionLoader> = {
  about: () =>
    import("@/components/portfolio/about").then((m) => ({
      default: m.About,
    })),
  processStrip: () =>
    import("@/components/portfolio/process-strip").then((m) => ({
      default: m.ProcessStrip,
    })),
  work: () =>
    import("@/components/portfolio/projects").then((m) => ({
      default: m.Projects,
    })),
  clients: () =>
    import("@/components/portfolio/client-work").then((m) => ({
      default: m.ClientWork,
    })),
  testimonialsStrip: () =>
    import("@/components/portfolio/testimonials-strip").then((m) => ({
      default: m.TestimonialsStrip,
    })),
  skills: () =>
    import("@/components/portfolio/skills").then((m) => ({
      default: m.Skills,
    })),
  shippedStrip: () =>
    import("@/components/portfolio/shipped-strip").then((m) => ({
      default: m.ShippedStrip,
    })),
  journey: () =>
    import("@/components/portfolio/journey-timeline").then((m) => ({
      default: m.JourneyTimeline,
    })),
  now: () =>
    import("@/components/portfolio/now-section").then((m) => ({
      default: m.NowSection,
    })),
  contact: () =>
    import("@/components/portfolio/contact").then((m) => ({
      default: m.Contact,
    })),
};

/* ── Developer-view overlays (dialog-based, closed by default) ────── */
export const devOverlayLoaders = {
  projectModal: () =>
    import("@/components/portfolio/project-modal").then((m) => ({
      default: m.ProjectModal,
    })),
  commandPalette: () =>
    import("@/components/portfolio/command-palette").then((m) => ({
      default: m.CommandPalette,
    })),
  shortcutsOverlay: () =>
    import("@/components/portfolio/keyboard-shortcuts-overlay").then((m) => ({
      default: m.KeyboardShortcutsOverlay,
    })),
};

/**
 * Warm every chunk of the given mode on browser idle. Import promises are
 * memoized by the module system, so repeat calls are cheap and page flips
 * after prefetch resolve synchronously.
 */
export function preloadPages(mode: "client" | "dev") {
  const loaders =
    mode === "client"
      ? Object.values(clientPageLoaders)
      : Object.values(devPageLoaders);
  for (const load of loaders) {
    try {
      void load();
    } catch {
      /* prefetch is best-effort; failures surface on real navigation */
    }
  }
}
