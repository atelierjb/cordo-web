import { llmsTxt } from "@/content/llms";

// /llms.txt: the site in brief for AI assistants (content/llms.ts).

export function GET() {
  return new Response(llmsTxt(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
