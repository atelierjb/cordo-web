"use client";

import dynamic from "next/dynamic";

/**
 * The DialKit tuning panel (dials.tsx), in development only. The check is on a build-time constant,
 * so production builds drop the import — DialKit never ships to visitors.
 */
export const DialsMount =
  process.env.NODE_ENV === "development"
    ? dynamic(() => import("./dials").then((m) => m.Dials), { ssr: false })
    : () => null;
