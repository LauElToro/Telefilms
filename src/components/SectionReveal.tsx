'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { MOTION_DURATION, MOTION_EASE } from '@/lib/motion';

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export default function SectionReveal({ children, className, style }: Props) {
  const reduceMotion = useReducedMotion();

  return (
    <m.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: reduceMotion ? 0 : MOTION_DURATION, ease: MOTION_EASE }}
      className={className}
      style={style}
    >
      {children}
    </m.div>
  );
}
