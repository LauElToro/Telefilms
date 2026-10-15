'use client';

import { useEffect, useRef } from 'react';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor, useEditorState, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { bodyToTipTapHtml } from '@/lib/editorialHtml';
import { legalBodyToTipTapHtml } from '@/lib/legalHtml';
import { cx } from '@/components/admin/ui';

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

function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cx(
        'inline-flex h-8 w-8 items-center justify-center rounded-[8px] transition-colors disabled:opacity-30',
        active ? 'bg-adm-accent/15 text-adm-accent-fg' : 'text-adm-muted hover:bg-adm-raised hover:text-adm-fg',
      )}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function Toolbar({ editor, legal }: { editor: Editor; legal: boolean }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      h1: e.isActive('heading', { level: 1 }),
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      ul: e.isActive('bulletList'),
      ol: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const setLink = () => {
    const prev = (editor.getAttributes('link').href as string | undefined) ?? '';
    const url = window.prompt('Dirección del enlace (vacío para quitarlo)', prev || 'https://');
    if (url === null) return;
    const href = url.trim();
    if (!href || href === 'https://') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
  };

  const sep = <span className="mx-1 h-5 w-px bg-adm-line" aria-hidden />;

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-adm-line px-1.5 py-1" role="toolbar" aria-label="Formato">
      <ToolbarButton icon={Bold} label="Negrita" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()} />
      <ToolbarButton icon={Italic} label="Cursiva" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()} />
      {sep}
      {legal ? (
        <ToolbarButton
          icon={Heading1}
          label="Título 1"
          active={s.h1}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        />
      ) : null}
      <ToolbarButton
        icon={Heading2}
        label="Subtítulo"
        active={s.h2}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      />
      <ToolbarButton
        icon={Heading3}
        label="Subtítulo menor"
        active={s.h3}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      />
      {sep}
      <ToolbarButton icon={List} label="Lista" active={s.ul} onClick={() => editor.chain().focus().toggleBulletList().run()} />
      <ToolbarButton
        icon={ListOrdered}
        label="Lista numerada"
        active={s.ol}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      />
      <ToolbarButton icon={Quote} label="Cita" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()} />
      <ToolbarButton icon={Link2} label="Enlace" active={s.link} onClick={setLink} />
      <span className="ml-auto" />
      <ToolbarButton icon={Undo2} label="Deshacer" disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()} />
      <ToolbarButton icon={Redo2} label="Rehacer" disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()} />
    </div>
  );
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
      ? '[&_h1]:mb-4 [&_h1]:mt-2 [&_h1]:text-lg [&_h1]:font-bold [&_h1]:uppercase [&_h1]:tracking-wide [&_h1]:text-adm-fg [&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-adm-fg [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-adm-fg [&_h4]:mb-2 [&_h4]:mt-4 [&_h4]:text-sm [&_h4]:font-bold [&_h4]:text-adm-fg'
      : '[&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-adm-fg [&_h3]:mb-2 [&_h3]:mt-3 [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-adm-fg';

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        codeBlock: false,
        link: false,
        heading: { levels: [...headingLevels] },
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: {
          class: 'text-adm-accent-fg underline underline-offset-2',
        },
      }),
      Placeholder.configure({
        placeholder: placeholder ?? '',
      }),
    ],
    content: toEditorHtml(value),
    editorProps: {
      attributes: {
        class: `press-rich-editor min-h-[220px] max-w-none px-4 py-3 text-sm leading-relaxed text-adm-fg outline-none focus:outline-none [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-0.5 [&_li]:pl-0.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_strong]:font-bold [&_b]:font-bold [&_blockquote]:border-l-2 [&_blockquote]:border-adm-accent/50 [&_blockquote]:pl-3 [&_blockquote]:text-adm-muted ${headingClass}`,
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
    return <div className={cx('min-h-[260px] animate-pulse rounded-[12px] border border-adm-line bg-adm-input', className)} />;
  }

  return (
    <div
      className={cx(
        'overflow-hidden rounded-[12px] border border-adm-line-strong bg-adm-input transition focus-within:border-adm-accent focus-within:ring-3 focus-within:ring-adm-accent/20',
        className,
      )}
    >
      <Toolbar editor={editor} legal={variant === 'legal'} />
      <EditorContent editor={editor} />
    </div>
  );
}
