'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminPressDelete({ secret, id }: { secret: string; id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function del() {
    if (!window.confirm('¿Eliminar esta publicación?')) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/${secret}/press/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => void del()}
      className="text-red-400 hover:underline disabled:opacity-50"
    >
      Eliminar
    </button>
  );
}
