import type { Metadata } from "next";
import { EspPage } from "@/components/esp-page";
import { FaqJsonLd } from "@/components/json-ld";
import { esp, espPath } from "@/content/esp";
import { shareImage } from "@/content/site";

// The E-S-P method, explained (components/esp-page.tsx, content/esp.ts).

export const metadata: Metadata = {
  title: { absolute: esp.meta.title },
  description: esp.meta.description,
  // The same words as Markdown beside it (index.md/route.ts).
  alternates: { canonical: espPath, types: { "text/markdown": `${espPath}/index.md` } },
  openGraph: { title: esp.meta.title, description: esp.meta.description, type: "article", url: espPath, images: [shareImage("esp-method")] },
};

export default function EspMethodPage() {
  return (
    <>
      <EspPage />
      <FaqJsonLd faq={esp.faq} />
    </>
  );
}
