import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
  },
  async headers() {
    return [
      {
        // The hero's frames (hero-scroll.tsx) never change at a given URL: a new render goes in a new
        // version folder (public/hero/swivel/v2/…). So browsers keep them for good instead of asking
        // again for every frame on every visit.
        source: "/hero/swivel/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
