import type { LandingContent } from "@/content/landing";
import { appStoreCategory, appStoreUrl, brand, contactEmail, maker, minimumIos, siteUrl } from "@/content/site";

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
        operatingSystem: `iOS ${minimumIos} or later`,
        applicationCategory: appStoreCategory,
        // Free to download; the membership is bought in the app, after the trial.
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        installUrl: appStoreUrl,
        downloadUrl: appStoreUrl,
        publisher: { "@type": "Organization", name: maker.name, url: maker.url },
        description: content.meta.description,
        url: new URL(path, siteUrl).toString(),
      }}
    />
  );
}

/** The site and who's behind the app, on the home page: its name for search results, how to reach
 *  it, and the company that makes it. */
export function SiteJsonLd() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: brand, url: `${siteUrl}/` }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: brand,
          url: `${siteUrl}/`,
          logo: `${siteUrl}/icon.svg`,
          parentOrganization: { "@type": "Organization", name: maker.name, url: maker.url },
          ...(contactEmail ? { email: contactEmail } : {}),
        }}
      />
    </>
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
