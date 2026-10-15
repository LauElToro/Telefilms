'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { cx, ui } from '@/components/admin/ui';

export default function AdminFilmDelete({ secret, id, title }: { secret: string; id: string; title?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function del() {
    if (!window.confirm(title ? `¿Eliminar «${title}»? No se puede deshacer.` : '¿Eliminar esta película?')) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/${secret}/films/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) router.refresh();
      else window.alert('No se pudo eliminar la película.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void del()}
      className={cx(ui.iconBtn, 'hover:border-adm-danger/40 hover:text-adm-danger')}
      title="Eliminar"
      aria-label={title ? `Eliminar ${title}` : 'Eliminar'}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );
}
