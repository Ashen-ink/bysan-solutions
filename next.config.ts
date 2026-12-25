import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  images: { unoptimized: true },
  cacheComponents: true,
  partialPrefetching: true,
  logging: { incomingRequests: { ignore: [/^\/s\//] } },
  async headers() {
    return ["/admin", "/api/admin", "/api/session", "/private", "/s"].map(prefix => ({
      source: prefix + "/:path*",
      headers: [
        { key: "Cache-Control", value: "private, no-store" },
        { key: "X-Robots-Tag", value: "noindex, nofollow" },
        { key: "Referrer-Policy", value: "no-referrer" },
        { key: "X-Frame-Options", value: "DENY" },
      ],
    }));
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
