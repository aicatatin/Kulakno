import Link from 'next/link';
import { ArrowLeft, PackageX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <PackageX className="h-7 w-7" />
      </div>
      <p className="mt-6 text-xs font-medium tracking-wider text-slate-500 uppercase dark:text-slate-400">
        Halaman Tidak Ditemukan · 404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
        Data atau halaman tidak ditemukan
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        Item kulakan mungkin sudah ditutup gelombangnya, dinonaktifkan oleh admin, atau tautan yang Anda buka tidak tersedia.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog Kulakno
        </Link>
        <Link
          href="/tentang"
          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Hubungi CS Kulakno
        </Link>
      </div>
    </div>
  );
}
