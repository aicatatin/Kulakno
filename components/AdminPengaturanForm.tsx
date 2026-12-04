'use client';

import React, { useActionState } from 'react';
import {
  simpanPengaturanAction,
  type SimpleActionState,
} from '@/app/admin/(protected)/actions';
import type { PengaturanToko } from '@/lib/types';

export function AdminPengaturanForm({
  pengaturan,
}: {
  pengaturan: PengaturanToko;
}) {
  const [state, action, pending] = useActionState<SimpleActionState, FormData>(
    simpanPengaturanAction,
    {}
  );

  return (
    <form
      action={action}
      className="max-w-xl rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      {state.error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {state.error}
        </div>
      )}
      {state.message && (
        <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {state.message}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Nama Layanan / Toko *
          </label>
          <input
            type="text"
            name="nama_toko"
            required
            defaultValue={pengaturan.namaToko}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Nomor WhatsApp CS (format 628xxx atau 08xxx) *
          </label>
          <input
            type="tel"
            name="nomor_wa"
            required
            defaultValue={pengaturan.nomorWa}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Jam Operasional *
          </label>
          <input
            type="text"
            name="jam_buka"
            required
            defaultValue={pengaturan.jamBuka}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Alamat Titik Ambil / Gudang *
          </label>
          <textarea
            name="alamat"
            required
            rows={3}
            defaultValue={pengaturan.alamat}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {pending ? 'Menyimpan...' : 'Simpan Pengaturan Kulakno'}
        </button>
      </div>
    </form>
  );
}
