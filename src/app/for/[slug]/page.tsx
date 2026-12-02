import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppJsonLd, FaqJsonLd } from "@/components/json-ld";
import { LandingPage } from "@/components/landing-page";
import { findVariant, variants } from "@/content/landings";
import { variantPath } from "@/content/landings/links";
import { brand, shareImage } from "@/content/site";

// inCordo for an audience or a problem (/for/athletes, /for/impostor-syndrome…): the landing layout
// with that page's copy (content/landings). Every one is prerendered; any other slug is a 404.

export function generateStaticParams() {
  return variants.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/for/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const variant = findVariant(slug);
  if (!variant) return {};
  const { tagline, description } = variant.content.meta;
  const title = `${brand} — ${tagline}`;
  const path = variantPath(slug);
  return {
    title: { absolute: title },
    description,
    // Its own address is the canonical one; the same words as Markdown beside it (index.md/route.ts).
    alternates: { canonical: path, types: { "text/markdown": `${path}/index.md` } },
    openGraph: { title, description, type: "website", url: path, images: [shareImage(`for-${slug}`)] },
  };
}

export default async function VariantPage({ params }: PageProps<"/for/[slug]">) {
  const { slug } = await params;
  const variant = findVariant(slug);
  if (!variant) notFound();
  const { content } = variant;
  return (
    <>
      <LandingPage content={content} />
      <AppJsonLd content={content} path={variantPath(slug)} />
      {content.faq ? <FaqJsonLd faq={content.faq} /> : null}
    </>
  );
}
