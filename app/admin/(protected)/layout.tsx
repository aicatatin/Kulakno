import React from 'react';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { requireAdminPage } from '@/lib/auth';
import { logoutAdminAction } from '@/app/admin/login/actions';

export const dynamic = 'force-dynamic';

const ADMIN_NAV = [
  { href: '/admin', label: 'Produk & Ringkasan' },
  { href: '/admin/pesanan', label: 'Pesanan PO & COD' },
  { href: '/admin/kategori', label: 'Kategori' },
  { href: '/admin/ulasan', label: 'Ulasan' },
  { href: '/admin/banner', label: 'Banner PO' },
  { href: '/admin/impor', label: 'Impor CSV' },
  { href: '/admin/pengaturan', label: 'Pengaturan Toko' },
  { href: '/admin/akun', label: 'Akun Admin' },
  { href: '/admin/log', label: 'Log Aktivitas' },
  { href: '/admin/password', label: 'Ganti Password' },
];

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdminPage();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        {/* Sidebar Navigasi Admin */}
        <aside className="w-full shrink-0 lg:w-60">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Admin Terautentikasi
              </p>
              <p className="mt-0.5 truncate text-sm font-bold text-slate-900 dark:text-slate-50">
                {session.admin.nama}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {session.email}
              </p>
            </div>

            <nav className="mt-3 grid grid-cols-2 gap-1 lg:grid-cols-1">
              {ADMIN_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <form action={logoutAdminAction} className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-red-950/40 dark:hover:text-red-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </form>
          </div>
        </aside>

        {/* Konten Utama Admin */}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  );
}
