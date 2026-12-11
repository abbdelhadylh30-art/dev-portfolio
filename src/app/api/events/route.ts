import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { hashIp } from "@/lib/ip-privacy";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = [
  "page_nav", "project_card_click", "project_modal_open", "project_screenshot_click",
  "modal_nav", "project_share", "project_live_click", "project_repo_click",
  "palette_open", "shortcuts_open", "rail_click", "theme_toggle", "filter_select",
  "contact_submit", "contact_copy_email", "shipped_click", "whatsapp_click",
  "contact_call", "mode_switch", "faq_open", "service_click", "result_card_click",
  "pricing_cta_click", "pricing_variant_switch", "language_switch", "palette_switch",
] as const;

const EventSchema = z.object({
  type: z.enum(ALLOWED_TYPES),
  slug: z.string().trim().max(80).optional().or(z.literal("")),
  label: z.string().trim().max(160).optional().or(z.literal("")),
});

/** Anonymous, rate-limited event collection. There is no analytics dashboard or read endpoint. */
export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = rateLimit(ip, { max: 30, windowMs: 60_000, scope: "events" });
  if (!rl.ok) {
    return NextResponse.json({ ok: false, error: "Too many events. Slow down." }, {
      status: 429,
      headers: { "Retry-After": String(rl.retryAfter) },
    });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = EventSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid event", issues: parsed.error.flatten() }, { status: 422 });
  }

  try {
    await db.event.create({
      data: {
        type: parsed.data.type,
        slug: parsed.data.slug ?? "",
        label: parsed.data.label ?? "",
        ip: await hashIp(ip),
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    // Analytics is optional and must never affect the visitor experience.
    return NextResponse.json({ ok: true, dropped: true }, { status: 201 });
  }
}
