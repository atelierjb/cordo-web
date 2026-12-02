import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComparePage } from "@/components/compare-page";
import { comparePath, comparisons, findComparison } from "@/content/compare";
import { shareImage } from "@/content/site";

// inCordo beside another kind of daily practice (/compare/gratitude-journal…): content/compare.ts.
// Every one is prerendered; any other slug is a 404.

export function generateStaticParams() {
  return comparisons.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/compare/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const comparison = findComparison(slug);
  if (!comparison) return {};
  const { title, description } = comparison;
  const path = comparePath(slug);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path, types: { "text/markdown": `${path}/index.md` } },
    openGraph: { title, description, type: "article", url: path, images: [shareImage(`compare-${slug}`)] },
  };
}

export default async function ComparisonPage({ params }: PageProps<"/compare/[slug]">) {
  const { slug } = await params;
  const comparison = findComparison(slug);
  if (!comparison) notFound();
  return <ComparePage comparison={comparison} />;
}
