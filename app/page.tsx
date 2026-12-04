import React, { Suspense } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';
import {
  getBannerAktif,
  getKatalogProduk,
  getKategoriList,
  getPengaturanToko,
} from '@/lib/data';
import { sanitizeSafeUrl } from '@/lib/validators';
import { ProductCard } from '@/components/ProductCard';
import { CatalogControls } from '@/components/CatalogControls';
import { RecentlyViewedStrip } from '@/components/RecentlyViewedStrip';
import { WhatsAppCsButton } from '@/components/WhatsAppCsButton';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams: Promise<{
    q?: string;
    kategori?: string;
    urut?: string;
    page?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const q = resolvedParams.q ?? '';
  const kategoriSlug = resolvedParams.kategori ?? 'semua';
  const urut = resolvedParams.urut ?? 'default';
  const parsedPage = Number(resolvedParams.page ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [katalog, kategoriList, bannerList, pengaturan] = await Promise.all([
    getKatalogProduk({ q, kategoriSlug, urut, page, pageSize: 9 }),
    getKategoriList(),
    getBannerAktif(),
    getPengaturanToko(),
  ]);

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (kategoriSlug && kategoriSlug !== 'semua') params.set('kategori', kategoriSlug);
    if (urut && urut !== 'default') params.set('urut', urut);
    if (targetPage > 1) params.set('page', String(targetPage));
    const qs = params.toString();
    return qs ? `/?${qs}` : '/';
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero Ringkas Buying Group */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {pengaturan.namaToko} · Buying Group UMKM · {pengaturan.jamBuka}
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance text-slate-900 sm:text-4xl dark:text-slate-50">
              Kulakan bahan baku & kemasan bersama dengan harga grosir pabrik
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Gabung kuota PO kolektif, kunci slot cukup dengan DP ringan, dan selesaikan pelunasan sisa secara COD saat serah-terima barang di luar aplikasi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/umkm/daftar"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap"
            >
              Daftar Akun UMKM
              <ArrowRight className="h-4 w-4" />
            </Link>
            <WhatsAppCsButton
              nomorWa={pengaturan.nomorWa}
              mode="modal"
              defaultTopik="request_barang"
              label="Request / Tanya CS"
            />
          </div>
        </div>
      </section>

      {/* Banner Gelombang PO / Promo Aktif dari Database (US-42) */}
      {bannerList.length > 0 && (
        <section className="mt-6 space-y-3" aria-label="Informasi Gelombang PO">
          {bannerList.map((b) => {
            const safeImg = sanitizeSafeUrl(b.gambar_url);
            const safeLink = sanitizeSafeUrl(b.tautan) || '/';
            return (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:px-6 dark:border-emerald-900/60 dark:bg-emerald-950/30"
              >
                <div className="flex items-center gap-4">
                  {safeImg && (
                    <img
                      src={safeImg}
                      alt={b.judul}
                      referrerPolicy="no-referrer"
                      className="h-14 w-20 rounded-lg object-cover shrink-0 bg-slate-200 dark:bg-slate-800"
                    />
                  )}
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                      {b.judul}
                    </h2>
                    {b.teks && (
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        {b.teks}
                      </p>
                    )}
                  </div>
                </div>
                {b.tautan && (
                  <Link
                    href={safeLink}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap shrink-0 dark:text-emerald-400"
                  >
                    Lihat info
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Filter, Pencarian, Urutan (US-11, US-15) */}
      <section className="mt-8">
        <Suspense fallback={<div className="h-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />}>
          <CatalogControls
            kategoriList={kategoriList}
            initialQ={q}
            initialKategori={kategoriSlug}
            initialUrut={urut}
          />
        </Suspense>
      </section>

      {/* Grid Katalog Produk dari Supabase (US-01) */}
      <section className="mt-8">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Katalog Pre-Order Kulakan
          </h2>
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {katalog.total} item ditemukan
          </span>
        </div>

        {!katalog.configured && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <p className="font-semibold">Konfigurasi Supabase belum terpasang di environment</p>
            <p className="mt-1 text-xs leading-relaxed">
              Isi <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, dan{' '}
              <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>, lalu jalankan skrip{' '}
              <code className="font-mono">supabase/schema.sql</code> di SQL Editor Supabase Anda.
            </p>
          </div>
        )}

        {katalog.items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
            <PackageOpen className="h-10 w-10 text-slate-400 dark:text-slate-500" />
            <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-slate-50">
              {q || kategoriSlug !== 'semua'
                ? 'Tidak ada item kulakan yang cocok dengan filter Anda'
                : 'Belum ada produk kulakan di katalog'}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {q || kategoriSlug !== 'semua'
                ? 'Coba ubah kata kunci pencarian, pilih kategori lain, atau hubungi CS Kulakno untuk request pengadaan barang.'
                : 'Admin Kulakno belum menambahkan item PO aktif. Silakan kembali lagi nanti atau ajukan kebutuhan bahan baku ke CS kami.'}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {(q || kategoriSlug !== 'semua') && (
                <Link
                  href="/"
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  Tampilkan Semua Produk
                </Link>
              )}
              <WhatsAppCsButton
                nomorWa={pengaturan.nomorWa}
                mode="modal"
                defaultTopik="request_barang"
                label="Ajukan Request Barang via WA"
              />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {katalog.items.map((produk) => (
                <ProductCard
                  key={produk.id}
                  produk={produk}
                  nomorWa={pengaturan.nomorWa}
                />
              ))}
            </div>

            {/* Paginasi Berbasis Query Database (US-16) */}
            {katalog.totalPages > 1 && (
              <nav
                aria-label="Paginasi katalog"
                className="mt-10 flex items-center justify-center gap-2"
              >
                <Link
                  href={buildPageHref(Math.max(1, katalog.page - 1))}
                  aria-disabled={katalog.page <= 1}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    katalog.page <= 1
                      ? 'pointer-events-none border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-600'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Sebelumnya
                </Link>

                <span className="px-3 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-400">
                  Halaman {katalog.page} dari {katalog.totalPages}
                </span>

                <Link
                  href={buildPageHref(Math.min(katalog.totalPages, katalog.page + 1))}
                  aria-disabled={katalog.page >= katalog.totalPages}
                  className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                    katalog.page >= katalog.totalPages
                      ? 'pointer-events-none border-slate-200 text-slate-400 dark:border-slate-800 dark:text-slate-600'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  Berikutnya
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </nav>
            )}
          </>
        )}
      </section>

      {/* Bagian Terakhir Dilihat (US-36) */}
      <RecentlyViewedStrip nomorWa={pengaturan.nomorWa} />
    </div>
  );
}
