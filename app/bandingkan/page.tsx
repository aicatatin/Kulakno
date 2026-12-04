'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Package, Scale, Trash2 } from 'lucide-react';
import { useKulakno } from '@/components/KulaknoContext';
import { formatRupiah } from '@/lib/toko';
import type { Produk } from '@/lib/types';

export default function BandingkanPage() {
  const { compareIds, removeCompare, clearCompare } = useKulakno();
  const [items, setItems] = useState<Produk[]>([]);
  const [missingNotice, setMissingNotice] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (compareIds.length === 0) {
      setItems([]);
      setMissingNotice(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/produk-ringkas?ids=${encodeURIComponent(compareIds.join(','))}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        const fetched = Array.isArray(data?.items) ? (data.items as Produk[]) : [];
        setItems(fetched);
        setMissingNotice(fetched.length < compareIds.length);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [compareIds]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Katalog
        </Link>

        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
          >
            Hapus Semua Pilihan
          </button>
        )}
      </div>

      <div className="mt-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Bandingkan 2 Item Kulakan
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Bandingkan spesifikasi, kategori, supplier, dan harga grosir dua item secara berdampingan (maksimal 2 item).
        </p>
      </div>

      {missingNotice && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          Salah satu item yang sebelumnya dipilih tidak ditemukan atau sudah dinonaktifkan oleh admin.
        </div>
      )}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="h-96 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-96 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <Scale className="h-10 w-10 text-slate-300 dark:text-slate-700" />
          <p className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            Belum ada item dipilih untuk dibandingkan
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Klik ikon timbangan pada maksimal 2 kartu produk di katalog untuk membandingkan spesifikasinya.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Pilih Produk di Katalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {items.map((item) => {
            const foto = item.foto_url || item.galeri_foto?.[0] || '';
            return (
              <div
                key={item.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {item.kategori || 'Umum'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCompare(item.id)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>

                <div className="mt-3 aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  {foto ? (
                    <img
                      src={foto}
                      alt={item.nama}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <Package className="h-10 w-10" />
                    </div>
                  )}
                </div>

                <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-50">
                  {item.nama}
                </h2>
                <p className="mt-1 text-xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {formatRupiah(item.harga)}
                </p>

                <dl className="mt-4 divide-y divide-slate-200 border-t border-slate-200 text-xs dark:divide-slate-800 dark:border-slate-800">
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500 dark:text-slate-400">Supplier</dt>
                    <dd className="font-medium text-slate-900 dark:text-slate-100">
                      {item.supplier_nama}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500 dark:text-slate-400">Sisa Slot PO</dt>
                    <dd className="font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {item.stok_slot > 0 ? `${item.stok_slot} slot` : 'Habis / Slot Penuh'}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-slate-500 dark:text-slate-400">Ketentuan DP</dt>
                    <dd className="font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {item.persen_dp}% DP · sisa COD
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Deskripsi Item
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.deskripsi || 'Belum ada deskripsi.'}
                  </p>
                </div>

                <Link
                  href={`/produk/${item.id}`}
                  className="mt-5 rounded-lg bg-slate-900 px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                >
                  Lihat Detail Produk
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
