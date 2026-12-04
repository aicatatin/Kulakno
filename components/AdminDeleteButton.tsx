'use client';

import React, { useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { hapusProdukAction } from '@/app/admin/(protected)/actions';

export function AdminDeleteButton({
  id,
  nama,
}: {
  id: string;
  nama: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    setError('');
    startTransition(async () => {
      const fd = new FormData();
      fd.append('id', id);
      const res = await hapusProdukAction(fd);
      if (res?.error) {
        setError(res.error);
      } else {
        setConfirming(false);
      }
    });
  };

  if (confirming) {
    return (
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="rounded bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isPending ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirming(false);
              setError('');
            }}
            className="rounded border border-slate-300 px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            Batal
          </button>
        </div>
        {error && (
          <p className="max-w-xs text-right text-[11px] font-medium text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirming(true)}
      aria-label={`Hapus ${nama}`}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
    >
      <Trash2 className="h-3.5 w-3.5" />
      Hapus
    </button>
  );
}
