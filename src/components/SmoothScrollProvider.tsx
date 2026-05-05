/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import Lenis from 'lenis';

type Props = {
  children: ReactNode;
  /**
   * Desactivar en touch suele sentirse “pesado” (especialmente iOS).
   * Si querés emular sitios tipo DashDigital también en mobile, ponelo en true.
   */
  enableOnTouch?: boolean;
};

export default function SmoothScrollProvider({
  children,
  enableOnTouch = false,
}: Props) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduceMotion = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    )?.matches;
    if (reduceMotion) return;

    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarsePointer && !enableOnTouch) return;

    const lenis = new Lenis({
      lerp: 0.1,
      duration: 1.1,
      smoothWheel: true,
      touchMultiplier: 1.5,
      wheelMultiplier: 1,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [enableOnTouch]);

  return children;
}

