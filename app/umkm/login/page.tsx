'use client';

import React, { Suspense, useActionState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { UserCheck } from 'lucide-react';
import { loginUmkmAction, type UmkmAuthState } from '@/app/umkm/actions';

function LoginUmkmForm() {
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/umkm/pesanan';
  const [state, action, pending] = useActionState<UmkmAuthState, FormData>(
    loginUmkmAction,
    {}
  );

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <UserCheck className="h-4 w-4" />
          Akun Pembeli UMKM
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Masuk Akun UMKM
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Masuk untuk memesan slot PO, melakukan simulasi DP, serta mencetak surat/bill DP Anda.
        </p>

        {state.error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {state.error}
          </div>
        )}

        <form action={action} className="mt-6 space-y-4">
          <input type="hidden" name="next" value={nextUrl} />

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Email UMKM
            </label>
            <input
              type="email"
              name="email"
              required
              defaultValue={state.fields?.email ?? ''}
              placeholder="usaha@contoh.com"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Password
            </label>
            <input
              type="password"
              name="password"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
          >
            {pending ? 'Memverifikasi...' : 'Masuk Akun UMKM'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600 dark:text-slate-400">
          Belum punya akun UMKM?{' '}
          <Link
            href={`/umkm/daftar?next=${encodeURIComponent(nextUrl)}`}
            className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Daftar akun baru
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginUmkmPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-10"><div className="h-80 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" /></div>}>
      <LoginUmkmForm />
    </Suspense>
  );
}
