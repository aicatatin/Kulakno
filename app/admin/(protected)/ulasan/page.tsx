import React from 'react';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { requireAdminPage } from '@/lib/auth';
import { getAdminUlasanList } from '@/lib/data';
import { moderasiUlasanAction } from '@/app/admin/(protected)/actions';

export const dynamic = 'force-dynamic';

export default async function AdminUlasanPage() {
  await requireAdminPage();
  const ulasanList = await getAdminUlasanList();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Moderasi Ulasan UMKM
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Ulasan yang disembunyikan tidak tampil di halaman publik dan tidak dihitung dalam rata-rata rating produk.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        {ulasanList.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada ulasan masuk.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {ulasanList.map((u) => (
              <div
                key={u.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-start"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {u.nama_pengulas}
                      {u.nama_umkm ? ` (${u.nama_umkm})` : ''}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-amber-600 dark:text-amber-400">
                      Rating {u.rating}/5
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Produk: {u.produk?.nama || u.produk_id}
                    </span>
                    {u.tersembunyi && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-red-600 dark:text-red-400">
                          Disembunyikan
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {u.komentar}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <form action={moderasiUlasanAction}>
                    <input type="hidden" name="id" value={u.id} />
                    <input
                      type="hidden"
                      name="aksi"
                      value={u.tersembunyi ? 'tampil' : 'sembunyi'}
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {u.tersembunyi ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Tampilkan
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Sembunyikan
                        </>
                      )}
                    </button>
                  </form>

                  <form action={moderasiUlasanAction}>
                    <input type="hidden" name="id" value={u.id} />
                    <input type="hidden" name="aksi" value="hapus" />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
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
