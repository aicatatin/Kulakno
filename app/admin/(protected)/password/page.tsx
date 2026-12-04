'use client';

import React, { useActionState, useState } from 'react';
import { KeyRound } from 'lucide-react';
import {
  gantiPasswordAdminAction,
  type SimpleActionState,
} from '@/app/admin/(protected)/actions';

export default function GantiPasswordPage() {
  const [state, action, pending] = useActionState<SimpleActionState, FormData>(
    gantiPasswordAdminAction,
    {}
  );
  const [clientError, setClientError] = useState('');
  const [pw, setPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSubmit = (formData: FormData) => {
    setClientError('');
    if (pw.length < 8) {
      setClientError('Password baru wajib minimal 8 karakter.');
      return;
    }
    if (pw !== confirmPw) {
      setClientError('Password baru dan konfirmasi password harus sama.');
      return;
    }
    action(formData);
  };

  return (
    <div className="max-w-lg rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <KeyRound className="h-4 w-4" />
        Keamanan Akun Admin
      </div>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-50">
        Ganti Password Admin
      </h1>
      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
        Gunakan password baru minimal 8 karakter agar akun pengelola Kulakno tetap aman.
      </p>

      {(clientError || state.error) && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {clientError || state.error}
        </div>
      )}

      {state.ok && state.message && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {state.message}
        </div>
      )}

      <form action={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="pw-baru"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Password Baru (minimal 8 karakter)
          </label>
          <input
            id="pw-baru"
            type="password"
            name="password_baru"
            required
            minLength={8}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="pw-konfirmasi"
            className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Konfirmasi Password Baru
          </label>
          <input
            id="pw-konfirmasi"
            type="password"
            name="konfirmasi_password"
            required
            minLength={8}
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {pending ? 'Memperbarui...' : 'Simpan Password Baru'}
        </button>
      </form>
    </div>
  );
}
