'use client';

import {
  createContext,
  useCallback,
  useContext,
  useTransition,
  type ReactNode,
} from 'react';
import { useUiVersion } from '@/components/UiVersionProvider';

type LocaleTransitionContextValue = {
  runWithLocaleTransition: (action: () => void) => void;
  isPending: boolean;
};

const LocaleTransitionContext =
  createContext<LocaleTransitionContextValue | null>(null);

export function useLocaleTransitionOptional() {
  return useContext(LocaleTransitionContext);
}

export function LocaleTransitionProvider({ children }: { children: ReactNode }) {
  const [isPending, startTransition] = useTransition();
  const { version } = useUiVersion();

  const runWithLocaleTransition = useCallback((action: () => void) => {
    startTransition(() => {
      action();
    });
  }, []);

  const overlay =
    version === 'v3'
      ? isPending
        ? 'bg-stone-900/15 opacity-100 backdrop-blur-[2px] pointer-events-auto cursor-wait'
        : 'pointer-events-none opacity-0 backdrop-blur-none'
      : version === 'v2'
        ? isPending
          ? 'bg-[#040b14]/25 opacity-100 backdrop-blur-[2px] pointer-events-auto cursor-wait'
          : 'pointer-events-none opacity-0 backdrop-blur-none'
        : isPending
          ? 'bg-brand-black/25 opacity-100 backdrop-blur-[2px] pointer-events-auto cursor-wait'
          : 'pointer-events-none opacity-0 backdrop-blur-none';

  return (
    <LocaleTransitionContext.Provider
      value={{ runWithLocaleTransition, isPending }}
    >
      <div
        aria-hidden
        className={`fixed inset-0 z-[200] transition-[opacity,backdrop-filter] duration-300 ease-out motion-reduce:transition-none ${overlay}`}
      />
      {children}
    </LocaleTransitionContext.Provider>
  );
}
