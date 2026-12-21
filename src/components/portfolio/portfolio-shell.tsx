"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type { PortfolioMode } from "@/lib/mode";
import { useModeTransform } from "@/lib/mode-transform";
import { PageRouterProvider, PageStage } from "@/components/portfolio/page-router";
import { Navbar } from "@/components/portfolio/navbar";
import { SectionRail } from "@/components/portfolio/section-rail";
import { ScrollProgress } from "@/components/portfolio/scroll-progress";
import { ModeSync } from "@/components/portfolio/mode-sync";
import { EntryCurtain } from "@/components/portfolio/entry-curtain";
import { ModeFlipOverlay } from "@/components/portfolio/mode-flip-overlay";
import { WhatsAppFab } from "@/components/portfolio/whatsapp-fab";
import { Footer } from "@/components/portfolio/contact";
import { DeepLinkHandler } from "@/components/portfolio/deep-link-handler";
import { AmbientMotionPause } from "@/components/portfolio/ambient-motion";
import { ClientFooter } from "@/components/portfolio/client-mode/client-footer";
import { PrefsProvider } from "@/lib/i18n/language";
import { useUIStore } from "@/lib/ui-store";
import { SmoothScroll } from "@/components/portfolio/smooth-scroll";
import {
  clientPageLoaders,
  devOverlayLoaders,
  devPageLoaders,
  preloadPages,
} from "@/lib/page-loaders";

/* ── Home sections: statically imported — they ARE the first paint ── */
import { Hero } from "@/components/portfolio/hero";
import { HighlightsStrip } from "@/components/portfolio/highlights-strip";
import { ClientHero } from "@/components/portfolio/client-mode/client-hero";

/* Dialog-based dev-view overlays (cmdk + Radix Dialog chunks) — closed by
   default, so their chunks load on first open instead of first paint.
   They are warmed on idle below, so ⌘K stays instant in practice. */
const ProjectModal = dynamic(devOverlayLoaders.projectModal);
const CommandPalette = dynamic(devOverlayLoaders.commandPalette);
const KeyboardShortcutsOverlay = dynamic(devOverlayLoaders.shortcutsOverlay);

/** True once `open` has been true at least once (stays mounted afterwards
    so Radix exit animations and focus return keep working). */
function useEverOpened(open: boolean) {
  const [ever, setEver] = React.useState(open);
  React.useEffect(() => {
    if (open) setEver(true);
  }, [open]);
  return ever;
}

/** Run `cb` off the critical path; returns a cancel function. Uses
    requestIdleCallback where available, setTimeout as fallback. */
function onIdle(cb: () => void, timeout: number): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(cb, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const t = window.setTimeout(cb, timeout);
  return () => window.clearTimeout(t);
}

function DeferredProjectModal() {
  const ever = useEverOpened(useUIStore((s) => s.modalSlug !== null));
  return ever ? <ProjectModal /> : null;
}

function DeferredCommandPalette() {
  const ever = useEverOpened(useUIStore((s) => s.paletteOpen));
  return ever ? <CommandPalette /> : null;
}

function DeferredShortcutsOverlay() {
  const ever = useEverOpened(useUIStore((s) => s.shortcutsOpen));
  return ever ? <KeyboardShortcutsOverlay /> : null;
}

/* ── Section registries ────────────────────────────────────────────
   Built HERE (client component) on purpose: element trees passed from a
   server component would serialize every dynamic chunk reference into the
   RSC flight payload, making Next ship all of them as eager <script>
   tags. Built client-side, only "home" is referenced up front — every
   other section's chunk loads on demand (then gets warmed on idle). */

/* Stage-height placeholder shown while a section chunk streams in (cold
   deep links). With idle prefetch below this is rarely seen. */
function PageFallback() {
  return <div aria-hidden className="min-h-[55vh]" />;
}

const Services = dynamic(clientPageLoaders.services, { loading: PageFallback });
const Results = dynamic(clientPageLoaders.results, { loading: PageFallback });
const ClientProcess = dynamic(clientPageLoaders.process, { loading: PageFallback });
const ClientPricing = dynamic(clientPageLoaders.pricing, { loading: PageFallback });
const AboutLite = dynamic(clientPageLoaders.about, { loading: PageFallback });
const TrustFaq = dynamic(clientPageLoaders.faq, { loading: PageFallback });
const ClientContact = dynamic(clientPageLoaders.contact, { loading: PageFallback });

const About = dynamic(devPageLoaders.about, { loading: PageFallback });
const ProcessStrip = dynamic(devPageLoaders.processStrip, { loading: PageFallback });
const Projects = dynamic(devPageLoaders.work, { loading: PageFallback });
const ClientWork = dynamic(devPageLoaders.clients, { loading: PageFallback });
const TestimonialsStrip = dynamic(devPageLoaders.testimonialsStrip, { loading: PageFallback });
const Skills = dynamic(devPageLoaders.skills, { loading: PageFallback });
const ShippedStrip = dynamic(devPageLoaders.shippedStrip, { loading: PageFallback });
const JourneyTimeline = dynamic(devPageLoaders.journey, { loading: PageFallback });
const NowSection = dynamic(devPageLoaders.now, { loading: PageFallback });
const ContactPage = dynamic(devPageLoaders.contact, { loading: PageFallback });

const CLIENT_SECTIONS: Record<string, React.ReactNode> = {
  home: <ClientHero />,
  services: <Services />,
  results: <Results />,
  process: <ClientProcess />,
  pricing: <ClientPricing />,
  about: <AboutLite />,
  faq: <TrustFaq />,
  contact: <ClientContact />,
};

const DEV_SECTIONS: Record<string, React.ReactNode> = {
  home: (
    <>
      <Hero />
      <HighlightsStrip />
    </>
  ),
  about: (
    <>
      <About />
      <ProcessStrip />
    </>
  ),
  work: <Projects />,
  clients: (
    <>
      <ClientWork />
      <TestimonialsStrip />
    </>
  ),
  skills: (
    <>
      <Skills />
      <ShippedStrip />
    </>
  ),
  journey: <JourneyTimeline />,
  now: <NowSection />,
  contact: <ContactPage />,
};

/** Apply the fixed visual skin associated with the selected portfolio view. */
function applyViewSkin(mode: PortfolioMode) {
  if (typeof document === "undefined") return;
  document.body.dataset.view = mode;
  document.documentElement.classList.toggle("dark", mode === "dev");
}

export function PortfolioShell({
  serverMode,
}: {
  serverMode: PortfolioMode;
}) {
  const [mounted, setMounted] = React.useState(false);
  const liveMode = useModeTransform((s) => s.liveMode);

  React.useEffect(() => {
    useModeTransform.getState().hydrate(serverMode);
    setMounted(true);
  }, [serverMode]);

  React.useEffect(() => {
    if (!mounted) return;
    applyViewSkin(liveMode);
  }, [liveMode, mounted]);

  React.useEffect(() => {
    if (!mounted) return;
    applyViewSkin(useModeTransform.getState().liveMode);
  }, [serverMode, mounted]);

  const mode: PortfolioMode = mounted ? liveMode : serverMode;

  /* Idle prefetch: after first paint settles, warm every page chunk of the
     live mode (and the dev-view overlay chunks) so page flips and ⌘K stay
     instant. requestIdleCallback keeps it off the critical path; the
     timeout guarantees it still happens on busy sessions. */
  React.useEffect(() => {
    if (!mounted) return;
    return onIdle(() => preloadPages(mode), 4000);
  }, [mounted, mode]);

  React.useEffect(() => {
    if (!mounted || mode !== "dev") return;
    return onIdle(() => {
      void devOverlayLoaders.projectModal();
      void devOverlayLoaders.commandPalette();
      void devOverlayLoaders.shortcutsOverlay();
    }, 6000);
  }, [mounted, mode]);

  return (
    <SmoothScroll>
      <PageRouterProvider
        mode={mode}
        elements={mode === "client" ? CLIENT_SECTIONS : DEV_SECTIONS}
      >
        <PrefsProvider>
          <EntryCurtain mode={mode} />
          <ModeFlipOverlay />
          <ScrollProgress />
          <SectionRail mode={mode} />
          <Navbar mode={mode} />
          <ModeSync />
          <WhatsAppFab />
          <AmbientMotionPause />
          <main className="flex-1">
            <PageStage />
          </main>
          {mode === "client" ? (
            <ClientFooter />
          ) : (
            <>
              <Footer />
              <DeferredCommandPalette />
              <DeepLinkHandler />
              <DeferredProjectModal />
              <DeferredShortcutsOverlay />
            </>
          )}
        </PrefsProvider>
      </PageRouterProvider>
    </SmoothScroll>
  );
}
