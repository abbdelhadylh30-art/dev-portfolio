"use client";

import { Star, GitFork, CircleDot, Loader2 } from "lucide-react";

import type { RepoLiveStats } from "@/lib/github-stats";

/**
 * Compact live-stats badges for a single repository.
 *
 * Renders a tiny "live" pulse + star/fork/issues counts when data is present,
 * a subtle loading shimmer while fetching, and nothing at all if the fetch
 * failed (graceful degradation).
 */
export function RepoStatBadges({
  repo,
  loading,
  compact = false,
}: {
  repo: RepoLiveStats | null;
  loading: boolean;
  compact?: boolean;
}) {
  if (loading && !repo) {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-muted-foreground/80">
        <Loader2 className="h-3 w-3 animate-spin" />
        live…
      </span>
    );
  }

  if (!repo) return null;

  const items = [
    { icon: Star, value: repo.stars, label: "stars" },
    { icon: GitFork, value: repo.forks, label: "forks" },
    { icon: CircleDot, value: repo.openIssues, label: "issues" },
  ];

  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground/80">
        <span className="relative flex h-1.5 w-1.5">
          {/* compositor-only ping (transform+opacity), hidden for reduced motion */}
          <span className="absolute inline-flex h-full w-full rounded-full border border-brand opacity-75 animate-ping motion-reduce:hidden" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
        </span>
        live
      </span>
      {items.map((it) => (
        <span
          key={it.label}
          className="inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground"
          title={`${it.value} ${it.label}`}
        >
          <it.icon className="h-3 w-3 text-brand" />
          <span className="font-semibold text-foreground/80">{it.value}</span>
          {!compact && (
            <span className="text-muted-foreground/75">{it.label}</span>
          )}
        </span>
      ))}
    </span>
  );
}
