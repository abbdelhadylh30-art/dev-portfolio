/* Page content elements (keyed by the page ids in src/lib/site-pages.ts).
   Only the home sections are statically imported here — they ARE the first
   paint. Every other section lives in src/lib/page-loaders.ts and becomes
   its own on-demand chunk via PortfolioShell. */
import { Hero } from "@/components/portfolio/hero";
import { HighlightsStrip } from "@/components/portfolio/highlights-strip";
import { ClientHero } from "@/components/portfolio/client-mode/client-hero";
import { PortfolioShell } from "@/components/portfolio/portfolio-shell";
import { projects } from "@/lib/portfolio-data";
import { getMode } from "@/lib/mode-server";

/**
 * Per-project social previews: a shared `?p=<slug>` deep link (copied from
 * the project modal) gets its own title, description and OG image —
 * `/api/og?p=<slug>` renders a branded project-brief card on the fly.
 * Anything else keeps the default profile metadata from layout.tsx.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<import("next").Metadata> {
  const params = await searchParams;
  const raw = params.p;
  const slug = (Array.isArray(raw) ? raw[0] : raw)?.toLowerCase();
  const project = slug ? projects.find((p) => p.slug === slug) : undefined;

  // Mode-aware fallback: the Business view is the default face of the site,
  // so links shared in WhatsApp/Instagram bios should preview a client-
  // facing card ("websites for businesses") instead of the developer résumé.
  // Dev-mode visitors keep the engineer-flavoured metadata from layout.tsx.
  if (!project) {
    const mode = await getMode();
    if (mode === "client") {
      // Two deliberate titles: the SERP <title> is keyword-led (what
      // owners actually search: web developer + Cairo + Egypt), while
      // the social/OG title stays emotional (what makes people click
      // a WhatsApp link preview).
      const title =
        "Web Developer in Cairo, Egypt — Abdelhady Gabriel";
      const socialTitle = "Websites that work as hard as you do — Abdelhady Gabriel";
      const description =
        "Fixed-price websites and booking systems for businesses in Egypt and the Gulf. Bilingual (Arabic + English), built to rank on Google. Free 15-min intro chat.";
      const image = "/api/og?mode=client";
      return {
        title,
        description,
        openGraph: {
          title: socialTitle,
          description,
          type: "website",
          siteName: "Abdelhady Gabriel",
          locale: "en_US",
          url: "/",
          images: [{ url: image, width: 1200, height: 630, alt: socialTitle }],
        },
        twitter: {
          card: "summary_large_image",
          title: socialTitle,
          description,
          images: [image],
        },
      };
    }
    return {};
  }

  const title = `${project.name} — Abdelhady Gabriel`;
  const description = project.description;
  const image = `/api/og?p=${project.slug}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [{ url: image, width: 1200, height: 630, alt: project.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function Home() {
  const mode = await getMode();

  /* The page trees now live in PortfolioShell (client) so every section
     except "home" is a true on-demand chunk: if the element registry were
     built here (server), every dynamic chunk reference would land in the
     RSC flight payload and Next would ship ALL of them as eager <script>
     tags — no saving at all. See src/lib/page-loaders.ts. */
  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* Subtle grain overlay — fixed, pointer-events-none */}
      <div
        aria-hidden
        className="bg-grain pointer-events-none fixed inset-0 -z-50 opacity-30 dark:opacity-40"
      />

      {/* Client cockpit: owns the live mode, the skin (body[data-view] +
          theme class), the paged router and all shared chrome. Mode
          switches are instant — the store flips and the other tree
          renders immediately. */}
      <PortfolioShell serverMode={mode} />
    </div>
  );
}
