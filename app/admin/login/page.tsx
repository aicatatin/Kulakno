'use client';

import React, { useActionState } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { loginAdminAction, type AdminLoginState } from './actions';

export default function AdminLoginPage() {
  const [state, action, pending] = useActionState<AdminLoginState, FormData>(
    loginAdminAction,
    {}
  );

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <Lock className="h-4 w-4" />
          Panel Koordinator Kulakno
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Login Admin
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Masuk menggunakan akun admin terdaftar di Supabase Auth untuk mengelola katalog PO, kuota slot, dan pesanan UMKM.
        </p>

        {state.error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {state.error}
          </div>
        )}

        <form action={action} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Email Admin
            </label>
            <input
              id="admin-email"
              type="email"
              name="email"
              required
              defaultValue={state.email ?? ''}
              placeholder="admin@kulakno.id"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              name="password"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            {pending ? 'Memverifikasi Sesi...' : 'Masuk ke Panel Admin'}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-200 pt-4 text-center dark:border-slate-800">
          <Link
            href="/"
            className="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline dark:text-slate-400 dark:hover:text-slate-200"
          >
            Kembali ke Katalog Publik
          </Link>
        </div>
      </div>
    </div>
  );
}
