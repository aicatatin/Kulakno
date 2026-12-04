import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import {
  getPengaturanToko,
  getProdukByIdPublic,
  getProdukTerkait,
  getUlasanProduk,
} from '@/lib/data';
import { getUmkmSession } from '@/lib/auth';
import { formatRupiah } from '@/lib/toko';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { ProductCard } from '@/components/ProductCard';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const produk = await getProdukByIdPublic(id);

  if (!produk) {
    return {
      title: 'Produk Tidak Ditemukan — Kulakno',
      description: 'Item kulakan tidak ditemukan atau sedang nonaktif.',
    };
  }

  const hargaText = formatRupiah(produk.harga);
  const title = `${produk.nama} (${hargaText}) — Kulakno`;
  const description =
    produk.deskripsi?.slice(0, 150) ||
    `Pre-order kulakan ${produk.nama} kategori ${produk.kategori} dengan harga ${hargaText} dari ${produk.supplier_nama}.`;
  const foto = produk.foto_url || produk.galeri_foto?.[0];

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      ...(foto ? { images: [{ url: foto, alt: produk.nama }] } : {}),
    },
  };
}

export default async function ProdukDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [produk, pengaturan, umkm] = await Promise.all([
    getProdukByIdPublic(id),
    getPengaturanToko(),
    getUmkmSession(),
  ]);

  if (!produk) {
    notFound();
  }

  const [{ ulasan, rataRating }, terkait] = await Promise.all([
    getUlasanProduk(produk.id),
    getProdukTerkait(produk.id, produk.kategori_id, produk.kategori),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Katalog
      </Link>

      <div className="mt-5">
        <ProductDetailClient
          produk={produk}
          nomorWa={pengaturan.nomorWa}
          umkm={umkm}
          ulasan={ulasan}
          rataRating={rataRating}
        />
      </div>

      {/* Produk Terkait Satu Kategori (US-17) */}
      {terkait.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Item Kulakan Terkait ({produk.kategori})
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {terkait.map((item) => (
              <ProductCard
                key={item.id}
                produk={item}
                nomorWa={pengaturan.nomorWa}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
