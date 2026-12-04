'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ArrowLeft } from 'lucide-react';
import { useKulakno } from '@/components/KulaknoContext';
import { ProductCard } from '@/components/ProductCard';
import { TOKO_DEFAULT } from '@/lib/toko';
import type { Produk } from '@/lib/types';

export default function FavoritPage() {
  const { favoritIds } = useKulakno();
  const [items, setItems] = useState<Produk[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (favoritIds.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/produk-ringkas?ids=${encodeURIComponent(favoritIds.join(','))}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setItems(Array.isArray(data?.items) ? data.items : []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [favoritIds]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Katalog
      </Link>

      <div className="mt-4 border-b border-slate-200 pb-5 dark:border-slate-800">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Daftar Belanja Rutin (Favorit)
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Item yang Anda tandai tersimpan di perangkat ini agar mudah dipesan ulang di gelombang PO berikutnya.
        </p>
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <Heart className="h-10 w-10 text-slate-300 dark:text-slate-700" />
          <p className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            Belum ada item favorit tersimpan
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tekan ikon hati pada kartu bahan baku atau halaman detail untuk menyimpannya di sini.
          </p>
          <Link
            href="/"
            className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            Jelajahi Katalog
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((produk) => (
            <ProductCard
              key={produk.id}
              produk={produk}
              nomorWa={TOKO_DEFAULT.nomorWa}
            />
          ))}
        </div>
      )}
    </div>
  );
}
