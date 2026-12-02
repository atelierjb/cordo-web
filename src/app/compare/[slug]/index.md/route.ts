import { comparisonMarkdown, comparisons, findComparison } from "@/content/compare";

// /compare/<slug>/index.md: the comparison as plain Markdown (content/compare.ts), for agents.

export function generateStaticParams() {
  return comparisons.map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: RouteContext<"/compare/[slug]/index.md">) {
  const { slug } = await params;
  const comparison = findComparison(slug);
  if (!comparison) return new Response("Not found\n", { status: 404 });
  return new Response(comparisonMarkdown(comparison), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
