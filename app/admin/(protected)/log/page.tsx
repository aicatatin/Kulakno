import React from 'react';
import { requireAdminPage } from '@/lib/auth';
import { getAdminLogList } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function AdminLogPage() {
  await requireAdminPage();
  const logs = await getAdminLogList();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Log Aktivitas Admin (50 Terakhir)
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Riwayat perubahan item kulakan, impor CSV, dan pengelolaan admin.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        {logs.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada log aktivitas tercatat.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Waktu</th>
                  <th className="py-2 pr-3 font-semibold">Admin</th>
                  <th className="py-2 pr-3 font-semibold">Aksi</th>
                  <th className="py-2 font-semibold">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-3 font-mono text-[11px] whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {new Date(log.created_at).toLocaleString('id-ID')}
                    </td>
                    <td className="py-2.5 pr-3 font-medium text-slate-900 dark:text-slate-100">
                      {log.admin_email}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      {log.aksi}
                    </td>
                    <td className="py-2.5 text-slate-700 dark:text-slate-300">
                      {log.detail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
