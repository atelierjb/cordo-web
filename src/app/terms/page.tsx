import type { Metadata } from "next";
import { LeadParagraph, TextPage } from "@/components/legal-page";
import { legalUpdated, terms } from "@/content/legal";

export const metadata: Metadata = { title: terms.title, description: terms.summary };

export default function TermsPage() {
  return (
    <TextPage eyebrow="Legal" title={terms.title} meta={`Last updated ${legalUpdated}`}>
      {terms.sections.map((section, i) => (
        <LeadParagraph key={i} lead={section.lead}>
          {section.body}
        </LeadParagraph>
      ))}
    </TextPage>
  );
}
