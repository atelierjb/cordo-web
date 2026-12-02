"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { buildHeroData, type HeroData, type HeroExamples } from "./data";

// The hero phone's made-up history, built once from the page's examples (data.ts) and handed to
// every screen of the app.

const HeroDataContext = createContext<HeroData | null>(null);

export function HeroDataProvider({ examples, children }: { examples: HeroExamples; children: ReactNode }) {
  const data = useMemo(() => buildHeroData(examples), [examples]);
  return <HeroDataContext value={data}>{children}</HeroDataContext>;
}

export function useHeroData(): HeroData {
  const data = useContext(HeroDataContext);
  if (!data) throw new Error("useHeroData needs a HeroDataProvider above it");
  return data;
}
