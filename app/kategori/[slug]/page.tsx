import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, PackageOpen } from 'lucide-react';
import { getKatalogProduk, getKategoriBySlug, getPengaturanToko } from '@/lib/data';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export default async function KategoriPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const resolvedSearch = await searchParams;
  const parsedPage = Number(resolvedSearch.page ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [kategori, pengaturan] = await Promise.all([
    getKategoriBySlug(slug),
    getPengaturanToko(),
  ]);

  if (!kategori) {
    notFound();
  }

  const katalog = await getKatalogProduk({
    kategoriSlug: kategori.slug,
    page,
    pageSize: 12,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Semua Kategori
      </Link>

      <div className="mt-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Kategori Kulakan
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
          {kategori.nama}
        </h1>
        {kategori.deskripsi && (
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
            {kategori.deskripsi}
          </p>
        )}
      </div>

      {katalog.items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <PackageOpen className="h-10 w-10 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            Belum ada item PO aktif di kategori {kategori.nama}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {katalog.items.map((produk) => (
            <ProductCard
              key={produk.id}
              produk={produk}
              nomorWa={pengaturan.nomorWa}
            />
          ))}
        </div>
      )}
    </div>
  );
}
