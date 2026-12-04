import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireAdminPage } from '@/lib/auth';
import { getKategoriList } from '@/lib/data';
import { AdminProductForm } from '@/components/AdminProductForm';

export const dynamic = 'force-dynamic';

export default async function TambahProdukPage() {
  await requireAdminPage();
  const kategoriList = await getKategoriList();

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
          Tambah Produk Kulakan Baru
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Input hasil negosiasi supplier beserta kuota slot PO dan persentase DP.
        </p>
      </div>

      <AdminProductForm kategoriList={kategoriList} />
    </div>
  );
}
