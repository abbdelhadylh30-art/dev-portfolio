"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { SectionDivider } from "@/components/portfolio/reveal";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  counter,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  counter?: { current: string; total: string };
}) {
  const isCenter = align === "center";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-72px" }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
      className={isCenter ? "mx-auto flex max-w-3xl flex-col items-center gap-4 text-center" : "flex flex-col gap-5"}
    >
      <div className={`flex w-full items-center gap-3 ${isCenter ? "justify-center" : "justify-between"}`}>
        <span className="inline-flex items-center gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground sm:text-xs">
          <span aria-hidden className="h-px w-8 bg-gradient-to-r from-brand to-brand-2" />
          <span className="brand-gradient-text">{eyebrow}</span>
        </span>
        {counter && (
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-muted-foreground/65 sm:text-xs" aria-label={`Section ${counter.current} of ${counter.total}`}>
            <span className="text-brand">{counter.current}</span>
            <span aria-hidden>/</span>
            <span>{counter.total}</span>
          </span>
        )}
      </div>

      <div className={isCenter ? "flex flex-col items-center gap-4" : "grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] lg:items-end lg:gap-12"}>
        <h2 className={`max-w-4xl text-balance text-3xl font-semibold leading-[1.08] tracking-[-0.045em] sm:text-4xl lg:text-5xl ${isCenter ? "mx-auto" : ""}`}>
          {title}
        </h2>
        {description && (
          <p className={`max-w-xl text-pretty text-sm leading-7 text-muted-foreground sm:text-base sm:leading-8 ${isCenter ? "mx-auto" : "lg:pb-1"}`}>
            {description}
          </p>
        )}
      </div>

      <SectionDivider className={`mt-1 ${isCenter ? "max-w-xs" : "w-full max-w-5xl"}`} />
    </motion.div>
  );
}
