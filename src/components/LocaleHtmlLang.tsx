'use client';

import { useEffect } from 'react';

export default function LocaleHtmlLang({ locale }: { locale: string }) {
  useEffect(() => {
    document.documentElement.lang = 'es';
    document.documentElement.dataset.country = locale;
  }, [locale]);
  return null;
}
