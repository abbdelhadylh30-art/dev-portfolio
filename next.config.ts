import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  // TypeScript errors fail the build — `ignoreBuildErrors` was removed so
  // type regressions can never silently ship. All `tsc --noEmit` errors are
  // fixed as of the audit follow-up; keep it this way.
  reactStrictMode: true,
  /**
   * The /api/og image route reads its fonts from `public/fonts/` at runtime.
   * On serverless (Vercel) those files only exist inside the function bundle
   * when explicitly traced — declare them so the OG card renders without
   * falling back to the (slow) Google Fonts CDN.
   */
  outputFileTracingIncludes: {
    "/api/**": ["./db/**/*"],
    "/": ["./db/**/*"],
    "/opengraph-image": ["./db/**/*"],
    "/api/og": ["./public/fonts/**/*"],
  },
};

export default nextConfig;
