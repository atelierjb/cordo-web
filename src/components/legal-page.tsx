import type { ReactNode } from "react";
import { Container, Eyebrow } from "./ui";

/** A text page (legal, support): the same left edge and type tokens as the landing page, one readable column. */
export function TextPage({
  eyebrow,
  title,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  meta?: string;
  children: ReactNode;
}) {
  return (
    <Container className="pb-32 pt-16 lg:pt-24">
      <article className="max-w-[680px]">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-4 text-headline">{title}</h1>
        {meta ? <p className="mt-4 text-sm text-muted-strong">{meta}</p> : null}
        <div className="mt-12 flex flex-col gap-6 text-body">{children}</div>
      </article>
    </Container>
  );
}

/** A paragraph that opens with a lead phrase ("Membership.") in ink, the rest a step quieter. */
export function LeadParagraph({ lead, children }: { lead?: string; children: ReactNode }) {
  return (
    <p className="text-muted-strong">
      {lead ? <span className="text-ink">{lead} </span> : null}
      {children}
    </p>
  );
}
