import { legalDocumentHtmlForDisplay } from '@/lib/legalHtml';

export default function LegalDocument({ text }: { text: string }) {
  const html = legalDocumentHtmlForDisplay(text);
  if (!html) return null;

  return (
    <article className="legal-document mt-8 text-[15px] leading-[1.72] text-slate-600 md:text-base md:leading-[1.75]">
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </article>
  );
}
