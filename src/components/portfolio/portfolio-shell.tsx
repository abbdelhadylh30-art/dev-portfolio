"use client";

import * as React from "react";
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
import { CommandPalette } from "@/components/portfolio/command-palette";
import { DeepLinkHandler } from "@/components/portfolio/deep-link-handler";
import { ProjectModal } from "@/components/portfolio/project-modal";
import { KeyboardShortcutsOverlay } from "@/components/portfolio/keyboard-shortcuts-overlay";
import { AmbientMotionPause } from "@/components/portfolio/ambient-motion";
import { ClientFooter } from "@/components/portfolio/client-mode/client-footer";
import { PrefsProvider } from "@/lib/i18n/language";

/** Apply the fixed visual skin associated with the selected portfolio view. */
function applyViewSkin(mode: PortfolioMode) {
  if (typeof document === "undefined") return;
  document.body.dataset.view = mode;
  document.documentElement.classList.toggle("dark", mode === "dev");
}

export function PortfolioShell({
  serverMode,
  clientElements,
  devElements,
}: {
  serverMode: PortfolioMode;
  clientElements: Record<string, React.ReactNode>;
  devElements: Record<string, React.ReactNode>;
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

  return (
    <PageRouterProvider
      mode={mode}
      elements={mode === "client" ? clientElements : devElements}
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
            <CommandPalette />
            <DeepLinkHandler />
            <ProjectModal />
            <KeyboardShortcutsOverlay />
          </>
        )}
      </PrefsProvider>
    </PageRouterProvider>
  );
}
