import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { requireAdminPage } from '@/lib/auth';
import { getAdminProdukById, getKategoriList } from '@/lib/data';
import { AdminProductForm } from '@/components/AdminProductForm';

export const dynamic = 'force-dynamic';

export default async function UbahProdukPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;

  const [produk, kategoriList] = await Promise.all([
    getAdminProdukById(id),
    getKategoriList(),
  ]);

  if (!produk) {
    notFound();
  }

  return (
    <div className="space-y-5">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Daftar Admin
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Ubah Item Kulakan: {produk.nama}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Perbarui harga, kuota slot PO, supplier, atau varian kemasan.
        </p>
      </div>

      <AdminProductForm produk={produk} kategoriList={kategoriList} />
    </div>
  );
}
