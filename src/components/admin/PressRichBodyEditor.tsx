'use client';

import { useEffect, useRef } from 'react';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { bodyToTipTapHtml } from '@/lib/editorialHtml';
import { legalBodyToTipTapHtml } from '@/lib/legalHtml';

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
  /** `legal`: títulos h1–h4 (p. ej. términos estilo documento). */
  variant?: 'editorial' | 'legal';
};

function normalizeForCompare(html: string): string {
  return html.replace(/\s+/g, ' ').trim();
}

export default function PressRichBodyEditor({
  value,
  onChange,
  placeholder,
  className,
  variant = 'editorial',
}: Props) {
  const lastFromParent = useRef<string | null>(null);
  const headingLevels = variant === 'legal' ? ([1, 2, 3, 4] as const) : ([2, 3] as const);

  function toEditorHtml(raw: string): string {
    return variant === 'legal' ? legalBodyToTipTapHtml(raw) : bodyToTipTapHtml(raw);
  }

  const headingClass =
    variant === 'legal'
      ? '[&_h1]:mb-4 [&_h1]:mt-2 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:uppercase [&_h1]:tracking-wide [&_h1]:text-white [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-white [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-white [&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:text-sm [&_h4]:font-bold [&_h4]:text-white/95'
      : '[&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold';

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        heading: { levels: [...headingLevels] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          class: 'text-brand-blue underline underline-offset-2',
        },
      }),
      Placeholder.configure({
        placeholder: placeholder ?? '',
      }),
    ],
    content: toEditorHtml(value),
    editorProps: {
      attributes: {
        class: `press-rich-editor prose-invert min-h-[200px] max-w-none px-3 py-2.5 text-sm leading-relaxed text-white/90 outline-none focus:outline-none [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-0.5 [&_li]:pl-0.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-bold [&_b]:font-bold [&_blockquote]:border-l-2 [&_blockquote]:border-white/25 [&_blockquote]:pl-3 [&_blockquote]:text-white/75 ${headingClass}`,
      },
    },
    onCreate: ({ editor }) => {
      lastFromParent.current = normalizeForCompare(editor.getHTML());
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastFromParent.current = normalizeForCompare(html);
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    const incoming = normalizeForCompare(toEditorHtml(value));
    if (incoming === lastFromParent.current) return;
    const cur = normalizeForCompare(editor.getHTML());
    if (incoming === cur) {
      lastFromParent.current = incoming;
      return;
    }
    editor.commands.setContent(toEditorHtml(value), { emitUpdate: false });
    lastFromParent.current = incoming;
  }, [value, editor, variant]);

  if (!editor) {
    return (
      <div
        className={`min-h-[200px] animate-pulse rounded-lg border border-zinc-700 bg-zinc-950/80 ${className ?? ''}`}
      />
    );
  }

  return (
    <div className={`rounded-lg border border-zinc-700 bg-zinc-950 ${className ?? ''}`}>
      <EditorContent editor={editor} />
    </div>
  );
}
