'use client';

import React, { useActionState } from 'react';
import {
  kelolaStatusAdminAction,
  tambahAdminAction,
  type SimpleActionState,
} from '@/app/admin/(protected)/actions';
import type { AdminUser } from '@/lib/types';

export function AdminAkunClient({
  adminList,
  currentUserId,
}: {
  adminList: AdminUser[];
  currentUserId: string;
}) {
  const [addState, addAction, addPending] = useActionState<
    SimpleActionState,
    FormData
  >(tambahAdminAction, {});

  return (
    <div className="space-y-6">
      {addState.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {addState.error}
        </div>
      )}
      {addState.message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {addState.message}
        </div>
      )}

      <form
        action={addAction}
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
          Tambah Rekan Admin Baru (Supabase Auth)
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-4">
          <input
            type="text"
            name="nama"
            required
            placeholder="Nama Koordinator"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="email"
            name="email"
            required
            placeholder="email@kulakno.id"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="password"
            name="password"
            required
            minLength={8}
            placeholder="Password min. 8 karakter"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={addPending}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {addPending ? 'Menambahkan...' : 'Tambah Admin'}
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
          Daftar Akun Admin ({adminList.length})
        </h2>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {adminList.map((adm) => {
            const isSelf = adm.id === currentUserId;
            return (
              <div
                key={adm.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {adm.nama}{' '}
                    {isSelf && (
                      <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                        (Akun Anda Saat Ini)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {adm.email} · Status: {adm.aktif ? 'Aktif' : 'Nonaktif'}
                  </p>
                </div>

                {!isSelf && (
                  <div className="flex items-center gap-2">
                    <form
                      action={async (fd) => {
                        await kelolaStatusAdminAction(fd);
                      }}
                    >
                      <input type="hidden" name="id" value={adm.id} />
                      <input
                        type="hidden"
                        name="aksi"
                        value={adm.aktif ? 'nonaktif' : 'aktif'}
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        {adm.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </form>

                    <form
                      action={async (fd) => {
                        await kelolaStatusAdminAction(fd);
                      }}
                    >
                      <input type="hidden" name="id" value={adm.id} />
                      <input type="hidden" name="aksi" value="hapus" />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                      >
                        Hapus
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
