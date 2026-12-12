"use client";

import { motion } from "framer-motion";
import { Store, Search, Scissors, Sparkles, ArrowUpRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { profile, type ClientResult } from "@/lib/portfolio-data";
import { usePrefs, GradTitle } from "@/lib/i18n/language";
import { SectionHeading } from "@/components/portfolio/section-heading";
import { trackEvent } from "@/lib/analytics";

const ICONS: Record<ClientResult["icon"], typeof Store> = {
  store: Store,
  search: Search,
  scissors: Scissors,
  cta: Sparkles,
};

/**
 * Business-view "Results" — the case studies retold as business outcomes.
 * The final card is a CTA: "The next story could be yours."
 */
export function Results() {
  const { t } = usePrefs();
  return (
    <section id="results" className="relative overflow-hidden border-t border-border/40 py-20 sm:py-28">
      <div className="pointer-events-none absolute -right-32 top-32 -z-10 h-56 w-56 rounded-full bg-brand-3/8 blur-[100px] pulse-slow float-c" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Page numeral — decorative ghost behind the heading (matches the navbar pager) */}
        <span aria-hidden className="page-ghost-num font-mono">03</span>

        <SectionHeading
          eyebrow={t.results.head.eyebrow}
          counter={{ current: "03", total: "08" }}
          title={<GradTitle parts={t.results.head.title} />}
          description={t.results.head.description}
        />

        <div className="mt-12 grid gap-5 sm:gap-6 lg:grid-cols-2">
          {t.results.items.map((r, idx) => {
            const Icon = ICONS[r.icon];
            const isCta = r.icon === "cta";
            return (
              <motion.article
                key={r.client}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className={`client-card tilt-card shine-sweep group relative flex flex-col rounded-2xl border p-6 sm:p-7 ${
                  isCta
                    ? "grad-border always border-brand/40 bg-gradient-to-br from-brand/12 via-card/60 to-card/40"
                    : "border-border/60 bg-card/50"
                }`}
                onClick={() => !isCta && trackEvent("result_card_click", { label: r.client })}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <span className={`icon-bob grid h-11 w-11 shrink-0 place-items-center rounded-xl ${
                      isCta ? "grad-badge" : "bg-gradient-to-br from-brand/20 to-brand-2/15 text-brand"
                    }`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold leading-tight text-foreground transition-colors group-hover:text-brand">
                        {r.client}
                      </h3>
                      <p className="text-xs text-muted-foreground">{r.headline}</p>
                    </div>
                  </div>
                  {!isCta && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  )}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{r.story}</p>

                {/* optional live-site link — only on cards that have a URL */}
                {r.url && (
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => trackEvent("result_live_site", { label: r.client })}
                    className="mt-3 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-brand transition-colors hover:text-brand/85"
                  >
                    {r.urlLabel}
                    <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                  </a>
                )}

                <div className="mt-auto pt-6">
                  <div className="grid grid-cols-3 gap-2">
                    {r.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="stat-topline rounded-xl border border-border/50 bg-background/60 px-2 py-3 text-center"
                      >
                        <div className="brand-gradient-text text-xl font-bold tracking-tight sm:text-2xl">
                          {/* dir=ltr keeps mixed tokens ("45×", "15→4", "<1.5s")
                              in reading order inside RTL paragraphs — same
                              island treatment as the hero stats */}
                          <span dir="ltr">{m.value}</span>
                        </div>
                        <div className="mt-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  {isCta && (
                    <Button
                      asChild
                      className="btn-shine mt-5 h-11 w-full rounded-full bg-brand text-sm font-semibold text-brand-foreground shadow-lg shadow-brand/25 transition-transform hover:scale-[1.02] hover:bg-brand/90"
                    >
                      <a
                        href={profile.whatsappUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={() => trackEvent("whatsapp_click", { label: "results_cta_card" })}
                      >
                        <MessageCircle className="me-2 h-4 w-4" />
                        {t.results.startChat}
                        <ArrowUpRight className="ms-2 h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Live concept builds — clickable proof for the exact niches we
            serve. Fictional brands, real booking flows; the copy says
            "concept", never "client". */}
        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">
                {t.results.demoStrip.kicker}
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                <GradTitle parts={t.results.demoStrip.title} />
              </h3>
            </div>
            <a
              href={t.results.demoStrip.hubUrl}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => trackEvent("demo_hub_open", { label: "results_strip" })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-brand"
            >
              {t.results.demoStrip.hubLabel}
              <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </a>
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {t.results.demoStrip.sub}
          </p>

          <div className="mt-8 grid max-w-4xl gap-5 md:grid-cols-2">
            {t.results.demoStrip.items.map((d, idx) => (
              <motion.a
                key={d.name}
                href={d.url}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => trackEvent("demo_open", { label: d.name })}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="client-card group relative flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card/50"
              >
                <div className="relative overflow-hidden">
                  <img
                    src={d.image}
                    alt={`${d.name} — live concept demo`}
                    width={1280}
                    height={800}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  {/* honesty tag — per-item: "Real client site" vs "Concept build";
                      the strip mixes one delivered site with two spec builds */}
                  <span className="absolute start-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur">
                    {d.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h4 className="text-sm font-semibold text-foreground transition-colors group-hover:text-brand">
                    {d.name}
                  </h4>
                  <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-muted-foreground">
                    {d.niche}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {d.blurb}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-medium text-brand">
                    {t.results.demoStrip.cta}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 rtl:-scale-x-100" />
                  </span>
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
