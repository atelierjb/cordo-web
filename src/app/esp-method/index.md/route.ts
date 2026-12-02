import { espMarkdown } from "@/content/esp";

// /esp-method/index.md: the page's words as plain Markdown (content/esp.ts), for agents.

export function GET() {
  return new Response(espMarkdown(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
