"use client";

import { motion } from "framer-motion";
import { Hammer, Book, Glasses, RefreshCw, Rss, ArrowUpRight } from "lucide-react";
import { nowSection } from "@/lib/now-notes";
import { SectionHeading } from "@/components/portfolio/section-heading";

const ICONS: Record<string, typeof Hammer> = { hammer: Hammer, book: Book, glasses: Glasses };

function relativeUpdated(iso: string) {
  const then = new Date(iso).getTime();
  const days = Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
  if (days < 1) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months > 1 ? "s" : ""} ago`;
}

export function NowSection() {
  return (
    <section id="now" className="relative overflow-hidden border-t border-border/40 py-20 sm:py-28">
      <div className="pointer-events-none absolute left-1/3 -bottom-32 -z-10 h-56 w-56 rounded-full bg-brand/8 blur-[100px] pulse-slow" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Now"
          counter={{ current: "07", total: "08" }}
          title={<>What I&apos;m working on <span className="text-brand">right now</span>.</>}
          description={nowSection.blurb}
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {nowSection.groups.map((group, gi) => {
            const Icon = ICONS[group.icon] ?? Hammer;
            return (
              <motion.div
                key={group.heading}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: gi * 0.1 }}
                className="rounded-2xl border border-border/60 bg-card/40 p-6 card-hover"
              >
                <div className="mb-4 flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand/15 text-brand">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <h3 className="text-base font-semibold text-foreground">{group.heading}</h3>
                  <span className="ml-auto font-mono text-[10px] text-muted-foreground/75">{group.entries.length} items</span>
                </div>
                <ul className="space-y-4">
                  {group.entries.map((entry) => (
                    <li key={entry.label} className="group/entry space-y-1 border-l border-border/40 pl-3 transition-colors group-hover/entry:border-brand/60">
                      <div className="text-sm font-semibold text-foreground transition-colors group-hover/entry:text-brand">{entry.label}</div>
                      <p className="text-xs leading-relaxed text-muted-foreground">{entry.detail}</p>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>
        <motion.div
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
          viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-3 font-mono text-[11px] text-muted-foreground/70"
        >
          <span className="inline-flex items-center gap-2"><RefreshCw className="h-3 w-3" />Last updated {relativeUpdated(nowSection.updatedAt)}</span>
          <span aria-hidden>·</span>
          <a href="/api/feed" className="inline-flex items-center gap-1.5 text-brand hover:underline"><Rss className="h-3 w-3" />Follow along <ArrowUpRight className="h-3 w-3" /></a>
        </motion.div>
      </div>
    </section>
  );
}
