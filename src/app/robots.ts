import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

/**
 * Generates /robots.txt. The site is fully public — everything is crawlable.
 */
export default function robots(): MetadataRoute.Robots {
  // Canonical production URL — see src/lib/site-url.ts.
  const baseUrl = SITE_URL;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
