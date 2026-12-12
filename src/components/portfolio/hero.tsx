"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Github, Command, BadgeCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { profile, stats } from "@/lib/portfolio-data";
import { AnimatedCounter } from "@/components/portfolio/animated-counter";
import { RoleRotator } from "@/components/portfolio/role-rotator";
import { useUIStore } from "@/lib/ui-store";
import { LiveStats } from "@/components/portfolio/live-stats";
import { trackEvent } from "@/lib/analytics";
import { entrySequenceDone } from "@/components/portfolio/entry-curtain";

export function Hero() {
  const reduceMotion = useReducedMotion();
  const initialDelay = reduceMotion || entrySequenceDone ? 0 : 0.25;

  const reveal = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 18 },
    show: (index: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0.18 : 0.55,
        delay: initialDelay + index * (reduceMotion ? 0.02 : 0.07),
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  return (
    <section id="top" className="hero-editorial relative isolate overflow-hidden pb-16 pt-28 sm:pb-20 sm:pt-36">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-grid bg-grid-fade opacity-40" />
      <div aria-hidden className="hero-editorial-glow pointer-events-none absolute -right-40 -top-40 -z-10 h-[34rem] w-[34rem] rounded-full blur-3xl" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div className="min-w-0">
          <motion.div variants={reveal} custom={0} initial="hidden" animate="show">
            <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-border/70 bg-card/70 px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-40" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
              </span>
              <span className="truncate">{profile.availability}</span>
            </span>
          </motion.div>

          <motion.p
            variants={reveal}
            custom={1}
            initial="hidden"
            animate="show"
            className="mt-8 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-brand"
          >
            Full-stack development · Product thinking · Thoughtful design
          </motion.p>

          <motion.h1
            variants={reveal}
            custom={2}
            initial="hidden"
            animate="show"
            className="mt-4 max-w-4xl text-balance text-5xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-6xl lg:text-7xl"
          >
            {profile.firstName}
            <span className="block text-foreground/55">{profile.lastName}</span>
          </motion.h1>

          <motion.div
            variants={reveal}
            custom={3}
            initial="hidden"
            animate="show"
            className="mt-5 flex min-h-8 items-center gap-3 text-sm font-medium text-brand sm:text-base"
          >
            <span className="h-px w-8 shrink-0 bg-brand/70" />
            <RoleRotator roles={profile.roleVariations} />
          </motion.div>

          <motion.p
            variants={reveal}
            custom={4}
            initial="hidden"
            animate="show"
            className="mt-6 max-w-2xl text-pretty text-base leading-8 text-muted-foreground sm:text-lg"
          >
            {profile.tagline}
          </motion.p>

          <motion.div
            variants={reveal}
            custom={5}
            initial="hidden"
            animate="show"
            className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap"
          >
            <Button asChild size="lg" className="h-12 rounded-full bg-brand px-6 font-semibold text-brand-foreground shadow-lg shadow-brand/15 transition-transform hover:-translate-y-0.5 hover:bg-brand/90">
              <a href="#work">
                Explore selected work
                <ArrowUpRight className="ms-2 h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-border/80 bg-card/50 px-6">
              <a href={profile.whatsappUrl} target="_blank" rel="noreferrer noopener" onClick={() => trackEvent("whatsapp_click", { label: "hero" })}>
                <BadgeCheck className="me-2 h-4 w-4 text-brand" />
                Get a free audit
                <ArrowUpRight className="ms-2 h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="icon" variant="ghost" className="h-12 w-12 rounded-full text-muted-foreground hover:text-brand" >
              <a href={profile.githubUrl} target="_blank" rel="noreferrer noopener" aria-label="GitHub profile">
                <Github className="h-5 w-5" />
              </a>
            </Button>
          </motion.div>

          <motion.button
            variants={reveal}
            custom={6}
            initial="hidden"
            animate="show"
            onClick={() => useUIStore.getState().openPalette()}
            className="mt-7 inline-flex min-h-10 items-center gap-2 rounded-lg text-xs text-muted-foreground transition-colors hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            aria-label="Open quick navigation"
          >
            <Command className="h-3.5 w-3.5" />
            Quick navigation
            <kbd className="rounded-md border border-border/70 bg-card px-1.5 py-1 font-mono text-[10px]">⌘ K</kbd>
          </motion.button>
        </div>

        <motion.aside
          variants={reveal}
          custom={4}
          initial="hidden"
          animate="show"
          className="relative mx-auto w-full max-w-sm lg:max-w-md"
          aria-label="Profile snapshot"
        >
          <div className="profile-panel relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/75 p-5 shadow-2xl shadow-black/10 backdrop-blur sm:p-7">
            <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand/20 via-brand to-brand/20" />
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Profile / 001</span>
              <Sparkles className="h-4 w-4 text-brand" />
            </div>
            <div className="mt-8 flex items-center gap-4">
              <Avatar className="h-20 w-20 border border-brand/30 shadow-lg sm:h-24 sm:w-24">
                <AvatarImage src={profile.portraitUrl || profile.avatarUrl} alt={profile.name} />
                <AvatarFallback className="bg-brand text-xl font-bold text-brand-foreground">AG</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight">{profile.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{profile.location}</p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-brand">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                  Available for selected work
                </p>
              </div>
            </div>
            <div className="my-7 h-px bg-border/80" />
            <p className="text-sm leading-7 text-muted-foreground">
              I care about the details behind a great product: reliable engineering, clear interfaces, accessible experiences, and performance that feels instant.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-muted/70 p-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Focus</span>
                <p className="mt-2 text-sm font-semibold">Web apps & SaaS</p>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Languages</span>
                <p className="mt-2 text-sm font-semibold">Arabic + English</p>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4 text-xs text-muted-foreground">
              <span>Based in Egypt</span>
              <span className="font-mono">UTC+2</span>
            </div>
          </div>
          <div aria-hidden className="pointer-events-none absolute -bottom-4 -right-4 -z-10 h-32 w-32 rounded-full border border-brand/20" />
          <div aria-hidden className="pointer-events-none absolute -bottom-8 -right-8 -z-10 h-32 w-32 rounded-full border border-brand/10" />
        </motion.aside>
      </div>

      <motion.div
        variants={reveal}
        custom={7}
        initial="hidden"
        animate="show"
        className="mx-auto mt-14 grid max-w-6xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/70 sm:mt-16 sm:grid-cols-4 sm:px-6"
      >
        {stats.map((stat) => (
          <div key={stat.label} className="flex min-w-0 flex-col justify-center bg-card px-3 py-5 text-center sm:px-5 sm:py-6">
            <div className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              <AnimatedCounter value={stat.value} />
            </div>
            <div className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{stat.label}</div>
            <div className="mt-1 text-xs text-muted-foreground/75">{stat.hint}</div>
          </div>
        ))}
      </motion.div>

      <div className="mx-auto mt-5 max-w-6xl px-4 sm:px-6">
        <LiveStats />
      </div>
    </section>
  );
}
