'use client';

import React, { useActionState, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  hapusKategoriAction,
  simpanKategoriAction,
  type SimpleActionState,
} from '@/app/admin/(protected)/actions';
import type { Kategori } from '@/lib/types';

export function AdminKategoriClient({
  kategoriList,
}: {
  kategoriList: Kategori[];
}) {
  const [addState, addAction, addPending] = useActionState<
    SimpleActionState,
    FormData
  >(simpanKategoriAction, {});
  const [editState, editAction, editPending] = useActionState<
    SimpleActionState,
    FormData
  >(simpanKategoriAction, {});
  const [delState, delAction, delPending] = useActionState<
    SimpleActionState,
    FormData
  >(hapusKategoriAction, {});

  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {(addState.error || editState.error || delState.error) && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {addState.error || editState.error || delState.error}
        </div>
      )}

      {(addState.message || editState.message || delState.message) && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {addState.message || editState.message || delState.message}
        </div>
      )}

      {/* Form Tambah Kategori */}
      <form
        action={addAction}
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
          Tambah Kategori Baru
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            name="nama"
            required
            placeholder="Nama kategori (mis: Bahan Kue)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="text"
            name="deskripsi"
            placeholder="Deskripsi singkat (opsional)"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={addPending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {addPending ? 'Menyimpan...' : 'Tambah Kategori'}
          </button>
        </div>
      </form>

      {/* Daftar Kategori */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
          Daftar Kategori ({kategoriList.length})
        </h2>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {kategoriList.map((k) => (
            <div
              key={k.id}
              className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
            >
              {editingId === k.id ? (
                <form
                  action={async (fd) => {
                    await editAction(fd);
                    setEditingId(null);
                  }}
                  className="flex flex-1 flex-wrap items-center gap-2"
                >
                  <input type="hidden" name="id" value={k.id} />
                  <input
                    type="text"
                    name="nama"
                    defaultValue={k.nama}
                    required
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <input
                    type="text"
                    name="deskripsi"
                    defaultValue={k.deskripsi}
                    placeholder="Deskripsi"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={editPending}
                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300"
                  >
                    Batal
                  </button>
                </form>
              ) : (
                <>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {k.nama}{' '}
                      <span className="font-mono text-xs font-normal text-slate-400">
                        /{k.slug}
                      </span>
                    </p>
                    {k.deskripsi && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {k.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(k.id)}
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      Ubah
                    </button>
                    <form action={delAction}>
                      <input type="hidden" name="id" value={k.id} />
                      <button
                        type="submit"
                        disabled={delPending}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Hapus
                      </button>
                    </form>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
