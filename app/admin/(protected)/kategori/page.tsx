import React from 'react';
import { requireAdminPage } from '@/lib/auth';
import { getKategoriList } from '@/lib/data';
import { AdminKategoriClient } from '@/components/AdminKategoriClient';

export const dynamic = 'force-dynamic';

export default async function AdminKategoriPage() {
  await requireAdminPage();
  const kategoriList = await getKategoriList();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Kelola Kategori Kulakan
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Kategori ini dipakai pada filter katalog publik, halaman kategori, dan form item kulakan.
        </p>
      </div>
      <AdminKategoriClient kategoriList={kategoriList} />
    </div>
  );
}
