'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { Kategori } from '@/lib/types';

interface CatalogControlsProps {
  kategoriList: Kategori[];
  initialQ: string;
  initialKategori: string;
  initialUrut: string;
}

export function CatalogControls({
  kategoriList,
  initialQ,
  initialKategori,
  initialUrut,
}: CatalogControlsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(initialQ);

  useEffect(() => {
    setQ(initialQ);
  }, [initialQ]);

  const navigateWith = (updates: {
    q?: string;
    kategori?: string;
    urut?: string;
    page?: string;
  }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (updates.q !== undefined) {
      if (updates.q.trim()) params.set('q', updates.q.trim());
      else params.delete('q');
    }
    if (updates.kategori !== undefined) {
      if (updates.kategori && updates.kategori !== 'semua') {
        params.set('kategori', updates.kategori);
      } else {
        params.delete('kategori');
      }
    }
    if (updates.urut !== undefined) {
      if (updates.urut && updates.urut !== 'default') {
        params.set('urut', updates.urut);
      } else {
        params.delete('urut');
      }
    }
    if (updates.page !== undefined) {
      if (updates.page === '1') params.delete('page');
      else params.set('page', updates.page);
    } else {
      params.delete('page');
    }

    const qs = params.toString();
    router.push(qs ? `/?${qs}` : '/');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateWith({ q });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSubmit} className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari bahan baku, kemasan, atau nama supplier..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-24 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          <button
            type="submit"
            className="absolute top-1.5 right-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            Cari
          </button>
        </form>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-slate-500 shrink-0" />
          <label htmlFor="urut-select" className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
            Urutkan:
          </label>
          <select
            id="urut-select"
            value={initialUrut || 'default'}
            onChange={(e) => navigateWith({ urut: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="default">Urutan Prioritas</option>
            <option value="terbaru">Gelombang Terbaru</option>
            <option value="termurah">Harga Termurah</option>
            <option value="termahal">Harga Termahal</option>
          </select>
        </div>
      </div>

      {kategoriList.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => navigateWith({ kategori: 'semua' })}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              !initialKategori || initialKategori === 'semua'
                ? 'bg-slate-900 text-white dark:bg-emerald-600'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Semua Kategori
          </button>
          {kategoriList.map((kat) => (
            <button
              key={kat.id}
              type="button"
              onClick={() => navigateWith({ kategori: kat.slug })}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                initialKategori === kat.slug
                  ? 'bg-slate-900 text-white dark:bg-emerald-600'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {kat.nama}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
