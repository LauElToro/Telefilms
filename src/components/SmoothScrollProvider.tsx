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

    let destroyed = false;
    let lenis: Lenis | null = null;

    const init = () => {
      if (destroyed) return;

      const hasScrollableAncestor = (node: HTMLElement) => {
        let el: HTMLElement | null = node;
        while (el && el !== document.documentElement) {
          if (el.hasAttribute('data-lenis-prevent')) return true;
          const style = window.getComputedStyle(el);
          const oy = style.overflowY;
          const ox = style.overflowX;
          if (
            oy === 'auto' ||
            oy === 'scroll' ||
            ox === 'auto' ||
            ox === 'scroll'
          ) {
            return true;
          }
          el = el.parentElement;
        }
        return false;
      };

      // En Lenis: usar **lerp** o **duration**. Con lerp bajo se siente “lag”.
      lenis = new Lenis({
        smoothWheel: true,
        lerp: 0.18,
        wheelMultiplier: 1,
        touchMultiplier: 1.25,
        autoRaf: true,
        anchors: true,
        prevent: (node) => {
          // Permite scrollers internos (carruseles / modales / dropdowns),
          // incluso si el evento nace en un hijo.
          return hasScrollableAncestor(node);
        },
      });
    };

    // Dejar que el primer render/paint ocurra antes de enganchar el scroll.
    const scheduleInit = () => {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => init());
      });
    };

    if ('requestIdleCallback' in window) {
      (window as unknown as { requestIdleCallback: (cb: () => void, opts?: { timeout?: number }) => number })
        .requestIdleCallback(scheduleInit, { timeout: 1200 });
    } else {
      scheduleInit();
    }

    const onVis = () => {
      if (!lenis) return;
      if (document.visibilityState === 'hidden') lenis.stop();
      else lenis.start();
    };
    document.addEventListener('visibilitychange', onVis);

    return () => {
      destroyed = true;
      document.removeEventListener('visibilitychange', onVis);
      lenis?.destroy();
      lenis = null;
    };
  }, [enableOnTouch]);

  return children;
}

