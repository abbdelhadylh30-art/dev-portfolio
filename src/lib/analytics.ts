"use client";

/** Lightweight client-side event forwarding to Google Tag Manager. */

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export type AnalyticsEventType =
  | "page_nav" | "project_card_click" | "project_modal_open" | "project_share"
  | "project_live_click" | "project_repo_click" | "project_screenshot_click"
  | "palette_open" | "shortcuts_open" | "theme_toggle" | "filter_select"
  | "contact_submit" | "whatsapp_click" | "contact_copy_email" | "contact_call"
  | "rail_click" | "modal_nav" | "shipped_click" | "mode_switch" | "faq_open"
  | "service_click" | "result_card_click" | "result_live_site" | "demo_open"
  | "demo_hub_open" | "pricing_cta_click" | "pricing_variant_switch"
  | "language_switch" | "palette_switch";

const THROTTLE_MS = 1000;
const lastSent = new Map<string, number>();

export function trackEvent(
  type: AnalyticsEventType,
  meta: { slug?: string; label?: string } = {}
): void {
  if (typeof window === "undefined") return;
  const key = `${type}:${meta.slug ?? ""}`;
  const now = Date.now();
  if (now - (lastSent.get(key) ?? 0) < THROTTLE_MS) return;
  lastSent.set(key, now);

  try {
    const dataLayer = (window.dataLayer = window.dataLayer ?? []);
    const entry: Record<string, unknown> = {
      event: type,
      event_slug: meta.slug ?? "",
      event_label: meta.label ?? "",
    };
    if (type === "page_nav") {
      entry.page_location = window.location.href;
      entry.page_title = meta.label ?? "";
    }
    dataLayer.push(entry);
  } catch {
    // Analytics must never interrupt the visitor experience.
  }
}
