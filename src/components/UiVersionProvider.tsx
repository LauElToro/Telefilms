'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type UiVersion = 'v1' | 'v2' | 'v3';

const STORAGE_KEY = 'telefilms-ui-version';

function readVersionFromDom(): UiVersion {
  if (typeof document === 'undefined') return 'v1';
  const a = document.documentElement.getAttribute('data-ui-version');
  if (a === 'v2' || a === 'v3') return a;
  return 'v1';
}

type Ctx = {
  version: UiVersion;
  setVersion: (v: UiVersion) => void;
};

const UiVersionContext = createContext<Ctx | null>(null);

export function UiVersionProvider({ children }: { children: ReactNode }) {
  const [version, setVersionState] = useState<UiVersion>('v1');
  const skipNextPersist = useRef(true);

  useLayoutEffect(() => {
    setVersionState(readVersionFromDom());
  }, []);

  useEffect(() => {
    if (skipNextPersist.current) {
      skipNextPersist.current = false;
      return;
    }
    document.documentElement.setAttribute('data-ui-version', version);
    try {
      localStorage.setItem(STORAGE_KEY, version);
    } catch {
      /* ignore */
    }
  }, [version]);

  const setVersion = useCallback((v: UiVersion) => {
    setVersionState(v);
  }, []);

  return (
    <UiVersionContext.Provider value={{ version, setVersion }}>
      {children}
    </UiVersionContext.Provider>
  );
}

export function useUiVersion() {
  const ctx = useContext(UiVersionContext);
  if (!ctx) {
    throw new Error('useUiVersion must be used within UiVersionProvider');
  }
  return ctx;
}
