'use client';

import React, { useActionState, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  hapusBannerAction,
  simpanBannerAction,
  toggleBannerAction,
  type SimpleActionState,
} from '@/app/admin/(protected)/actions';
import type { Banner } from '@/lib/types';

export function AdminBannerClient({ bannerList }: { bannerList: Banner[] }) {
  const [state, action, pending] = useActionState<SimpleActionState, FormData>(
    simpanBannerAction,
    {}
  );
  const [editing, setEditing] = useState<Banner | null>(null);

  return (
    <div className="space-y-6">
      {state.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {state.error}
        </div>
      )}
      {state.message && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {state.message}
        </div>
      )}

      <form
        key={editing?.id ?? 'new'}
        action={async (fd) => {
          await action(fd);
          setEditing(null);
        }}
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
            {editing ? `Ubah Banner: ${editing.judul}` : 'Tambah Banner Gelombang PO / Promo'}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-medium text-slate-500 hover:underline"
            >
              Batal Ubah
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Judul Banner *
            </label>
            <input
              type="text"
              name="judul"
              required
              defaultValue={editing?.judul ?? ''}
              placeholder="Contoh: Gelombang PO Minggu Ini Tutup Jumat 17.00 WIB"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tautan Tujuan
            </label>
            <input
              type="text"
              name="tautan"
              defaultValue={editing?.tautan ?? '/'}
              placeholder="/kategori/bahan-kering"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Teks Keterangan
            </label>
            <input
              type="text"
              name="teks"
              defaultValue={editing?.teks ?? ''}
              placeholder="Diskon ongkir gudang untuk pemesanan minimal 3 slot."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              URL Gambar Banner (Opsional)
            </label>
            <input
              type="text"
              name="gambar_url"
              defaultValue={editing?.gambar_url ?? ''}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="banner-aktif"
              type="checkbox"
              name="aktif"
              defaultChecked={editing ? editing.aktif : true}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600"
            />
            <label htmlFor="banner-aktif" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Aktifkan banner di beranda
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {pending ? 'Menyimpan...' : editing ? 'Simpan Perubahan Banner' : 'Simpan Banner Baru'}
        </button>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
          Daftar Banner ({bannerList.length})
        </h2>
        {bannerList.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Belum ada banner promo/gelombang PO.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {bannerList.map((b) => (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {b.judul}{' '}
                    <span
                      className={`text-xs font-medium ${
                        b.aktif ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      ({b.aktif ? 'Aktif' : 'Nonaktif'})
                    </span>
                  </p>
                  {b.teks && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">{b.teks}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditing(b)}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    Ubah
                  </button>
                  <form action={toggleBannerAction}>
                    <input type="hidden" name="id" value={b.id} />
                    <input
                      type="hidden"
                      name="next_aktif"
                      value={b.aktif ? 'false' : 'true'}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      {b.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </form>
                  <form action={hapusBannerAction}>
                    <input type="hidden" name="id" value={b.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
