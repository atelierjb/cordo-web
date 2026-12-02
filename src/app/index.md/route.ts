import { home } from "@/content/landings/home";
import { landingMarkdown } from "@/content/markdown";

// /index.md: the home page's words as plain Markdown (content/markdown.ts), as each /for/ page has.

export function GET() {
  return new Response(landingMarkdown(home, "/"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
