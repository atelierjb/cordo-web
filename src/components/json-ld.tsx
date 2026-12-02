import type { LandingContent } from "@/content/landing";
import { brand, siteUrl } from "@/content/site";

// Structured data (schema.org, as JSON-LD) for search engines and agents: what the app is, and a
// page's questions and answers. Only what the page itself says.

function JsonLd({ data }: { data: object }) {
  // "<" escaped, so nothing in the copy can close the script.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** The app, as the page at `path` describes it. */
export function AppJsonLd({ content, path }: { content: LandingContent; path: string }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "MobileApplication",
        name: brand,
        operatingSystem: "iOS",
        description: content.meta.description,
        url: new URL(path, siteUrl).toString(),
      }}
    />
  );
}

/** The page's questions and answers. */
export function FaqJsonLd({ faq }: { faq: NonNullable<LandingContent["faq"]> }) {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faq.items.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      }}
    />
  );
}
