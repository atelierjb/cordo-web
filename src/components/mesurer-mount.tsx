"use client";

import dynamic from "next/dynamic";

/**
 * Mesurer (mesurer.dev) — rulers, guides, measuring, inspecting, annotating and comments to copy for
 * an agent — on every page, in development only. The check is on a build-time constant, so
 * production builds drop the import: visitors never get the toolbar. Its styles come with it (it
 * injects them into its own shadow root), and what you draw or write stays in this browser.
 */
export const MesurerMount =
  process.env.NODE_ENV === "development"
    ? dynamic(
        () =>
          import("mesurer").then(({ Mesurer }) =>
            // It starts folded down to its icon; open it when it's wanted.
            function MesurerMinimized() {
              return <Mesurer initialState={{ minimized: true }} />;
            },
          ),
        { ssr: false },
      )
    : () => null;
