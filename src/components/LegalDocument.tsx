import React from 'react';
import { parseLegalText } from '@/lib/legalText';

export default function LegalDocument({ text }: { text: string }) {
  const blocks = parseLegalText(text);

  if (!blocks.length) return null;

  return (
    <article className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-8 md:px-10 md:py-10">
      <div className="mx-auto max-w-3xl">
        {blocks.map((b, idx) => {
          if (b.type === 'h2') {
            return (
              <h2
                key={`${idx}-${b.text}`}
                className="mt-10 first:mt-0 text-base font-bold uppercase tracking-wide text-white"
              >
                {b.text}
              </h2>
            );
          }
          if (b.type === 'ul') {
            return (
              <ul key={idx} className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-white/80">
                {b.items.map((it, j) => (
                  <li key={`${idx}-${j}`}>{it}</li>
                ))}
              </ul>
            );
          }
          return (
            <p key={idx} className="mt-4 text-sm leading-relaxed text-white/80">
              {b.text}
            </p>
          );
        })}
      </div>
    </article>
  );
}

