import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.VERCEL ? {} : { output: "standalone" as const }),
  reactStrictMode: true,
  outputFileTracingIncludes: {
    "/api/og": ["./public/fonts/**/*"],
  },
};

export default nextConfig;
