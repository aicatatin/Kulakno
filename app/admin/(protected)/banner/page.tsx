import React from 'react';
import { requireAdminPage } from '@/lib/auth';
import { getAdminBannerList } from '@/lib/data';
import { AdminBannerClient } from '@/components/AdminBannerClient';

export const dynamic = 'force-dynamic';

export default async function AdminBannerPage() {
  await requireAdminPage();
  const bannerList = await getAdminBannerList();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Kelola Banner Gelombang PO & Promo
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Banner aktif otomatis tampil di halaman beranda katalog Kulakno.
        </p>
      </div>
      <AdminBannerClient bannerList={bannerList} />
    </div>
  );
}
