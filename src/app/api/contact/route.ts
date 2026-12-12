import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import { notifyContactEmail } from "@/lib/notify-email";

export const dynamic = "force-dynamic";

const PROJECT_TYPES = ["New site", "Redesign", "Web app", "Free audit", "Other"] as const;

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100, "Name is too long"),
  email: z.string().trim().email("Enter a valid email").max(160),
  subject: z.string().trim().max(200, "Subject is too long").optional().or(z.literal("")),
  projectType: z.enum(PROJECT_TYPES).optional().default("Other"),
  body: z.string().trim().min(10, "Message must be at least 10 characters").max(5000, "Message is too long (max 5000 characters)"),
  website: z.string().max(0, "Spam detected").optional().default(""),
});

export async function POST(request: Request) {
  const rl = rateLimit(getClientIp(request));
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: `Too many messages. Please try again in ${rl.retryAfter}s.` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = ContactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }

  const { name, email, subject, projectType, body } = parsed.data;
  const notify = await notifyContactEmail({ name, email, subject, projectType, body });
  if (notify.provider !== "none" && !notify.ok) {
    console.warn("[api/contact] email notification failed:", notify.provider, notify.detail);
  }

  // Contact messages are delivered by email; no private inbox or database
  // is maintained by this public portfolio.
  return NextResponse.json(
    { ok: true, persisted: false, emailed: notify.ok, fallback: notify.ok ? undefined : "whatsapp" },
    { status: 201 }
  );
}

export async function GET() {
  return NextResponse.json({ ok: true, endpoint: "contact", method: "POST" });
}
