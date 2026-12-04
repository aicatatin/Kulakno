import React from 'react';
import { requireAdminPage } from '@/lib/auth';
import { getAdminUsersList } from '@/lib/data';
import { AdminAkunClient } from '@/components/AdminAkunClient';

export const dynamic = 'force-dynamic';

export default async function AdminAkunPage() {
  const session = await requireAdminPage();
  const adminList = await getAdminUsersList();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Kelola Akun Admin Kulakno
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Tambah rekan koordinator via Supabase Auth atau nonaktifkan akses admin lain (akun Anda sendiri tidak dapat dihapus).
        </p>
      </div>
      <AdminAkunClient
        adminList={adminList}
        currentUserId={session.userId}
      />
    </div>
  );
}
