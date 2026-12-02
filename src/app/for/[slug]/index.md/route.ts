import { findVariant, variants } from "@/content/landings";
import { variantPath } from "@/content/landings/links";
import { landingMarkdown } from "@/content/markdown";

// /for/<slug>/index.md: the page's words as plain Markdown (content/markdown.ts), for agents. The
// page links to it (<link rel="alternate" type="text/markdown">), and so does /llms.txt.

export function generateStaticParams() {
  return variants.map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: RouteContext<"/for/[slug]/index.md">) {
  const { slug } = await params;
  const variant = findVariant(slug);
  if (!variant) return new Response("Not found\n", { status: 404 });
  return new Response(landingMarkdown(variant.content, variantPath(slug)), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
