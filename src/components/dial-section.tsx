"use client";

import type { ComponentProps } from "react";
import { SectionContext, type SectionId } from "./tuning";

/**
 * A landing-page <section> that the motion settings know by name: the components inside it take the
 * section's reveal and replay with it (tuning.ts), and in development the DialKit panel opens this
 * section's settings while it's in view (dials.tsx).
 */
export function DialSection({ dial, children, ...props }: { dial: SectionId } & ComponentProps<"section">) {
  return (
    <SectionContext value={dial}>
      <section data-dial-section={dial} {...props}>
        {children}
      </section>
    </SectionContext>
  );
}
