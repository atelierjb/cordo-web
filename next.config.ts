import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    agentUpgrade: "security",
  },
  // Plausible Analytics through this site's own address (layout.tsx): its script and the visits it
  // counts go via incordo.app, so blockers that stop plausible.io don't hide those visits.
  async rewrites() {
    return [
      { source: "/js/script.js", destination: "https://plausible.io/js/pa--tmkMUq4CNjy4mlSTWh17.js" },
      { source: "/api/event", destination: "https://plausible.io/api/event" },
    ];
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
