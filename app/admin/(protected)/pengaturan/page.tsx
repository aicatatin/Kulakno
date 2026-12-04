import React from 'react';
import { requireAdminPage } from '@/lib/auth';
import { getPengaturanToko } from '@/lib/data';
import { AdminPengaturanForm } from '@/components/AdminPengaturanForm';

export const dynamic = 'force-dynamic';

export default async function AdminPengaturanPage() {
  await requireAdminPage();
  const pengaturan = await getPengaturanToko();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Pengaturan Profil Kulakno
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Perubahan di sini otomatis diterapkan ke header, footer, halaman Tentang, dan nomor WhatsApp CS (dengan fallback ke lib/toko.js).
        </p>
      </div>
      <AdminPengaturanForm pengaturan={pengaturan} />
    </div>
  );
}
