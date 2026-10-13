import type { ReactNode } from 'react';
import { PAGE_SHELL } from '@/constants/layout';
import { EYEBROW, INNER_HEADER, PAGE_LEAD, PAGE_TITLE } from '@/components/publicUi';

type Props = {
  title: string;
  eyebrow?: string;
  lead?: string;
  children?: ReactNode;
  shellClassName?: string;
};

export default function PublicPageHeader({ title, eyebrow, lead, children, shellClassName = PAGE_SHELL }: Props) {
  return (
    <header className={`${shellClassName} ${INNER_HEADER}`}>
      {eyebrow ? <p className={EYEBROW}>{eyebrow}</p> : null}
      <h1 className={`${PAGE_TITLE} ${eyebrow ? 'mt-3' : ''}`}>{title}</h1>
      {lead ? <p className={PAGE_LEAD}>{lead}</p> : null}
      {children}
    </header>
  );
}
