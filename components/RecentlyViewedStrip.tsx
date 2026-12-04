'use client';

import React, { useEffect, useState } from 'react';
import { useKulakno } from './KulaknoContext';
import { ProductCard } from './ProductCard';
import type { Produk } from '@/lib/types';

export function RecentlyViewedStrip({ nomorWa }: { nomorWa: string }) {
  const { recentIds } = useKulakno();
  const [items, setItems] = useState<Produk[]>([]);

  useEffect(() => {
    if (recentIds.length === 0) {
      setItems([]);
      return;
    }

    let cancelled = false;
    fetch(`/api/produk-ringkas?ids=${encodeURIComponent(recentIds.join(','))}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data?.items)) {
          setItems(data.items);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [recentIds]);

  if (items.length === 0) return null;

  return (
    <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Terakhir dilihat
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Riwayat di perangkat Anda
        </span>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 3).map((produk) => (
          <ProductCard key={produk.id} produk={produk} nomorWa={nomorWa} />
        ))}
      </div>
    </section>
  );
}
