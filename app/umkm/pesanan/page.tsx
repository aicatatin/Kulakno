import React from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FileText, LogOut } from 'lucide-react';
import { getUmkmSession } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { formatRupiah } from '@/lib/toko';
import { logoutUmkmAction } from '@/app/umkm/actions';
import type { PesananPo } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function UmkmPesananPage() {
  const umkm = await getUmkmSession();
  if (!umkm) {
    redirect('/umkm/login?next=/umkm/pesanan');
  }

  const admin = createSupabaseAdminClient();
  let pesanan: PesananPo[] = [];
  if (admin) {
    const { data } = await admin
      .from('pesanan_po')
      .select('*')
      .eq('umkm_id', umkm.id)
      .order('created_at', { ascending: false });
    pesanan = (data ?? []) as PesananPo[];
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            ID UMKM: {umkm.kode_umkm}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
            {umkm.nama_umkm}
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Pemilik: {umkm.nama_pemilik} · {umkm.email} · +{umkm.kontak}
          </p>
        </div>

        <form action={logoutUmkmAction}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-3.5 w-3.5" />
            Keluar Akun UMKM
          </button>
        </form>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">
            Riwayat Pesanan PO & Surat DP
          </h2>
          <Link
            href="/"
            className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            + Pesan Slot PO Baru
          </Link>
        </div>

        {pesanan.length === 0 ? (
          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              Belum ada pesanan PO atas nama {umkm.nama_umkm}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Buka detail item di katalog untuk memesan slot PO dan melakukan simulasi pembayaran DP.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Lihat Katalog PO
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {pesanan.map((p) => (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {p.kode_invoice}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        p.status_dp === 'DP_SUKSES'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : p.status_dp === 'MENUNGGU_DP'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {p.status_dp === 'DP_SUKSES'
                        ? 'DP Terbayar (Slot Terkunci)'
                        : p.status_dp === 'MENUNGGU_DP'
                          ? 'Menunggu Pembayaran DP'
                          : p.status_dp}
                    </span>
                  </div>

                  <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-slate-50">
                    {p.pesan_apa} · {p.jumlah} slot
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Supplier: {p.supplier_siapa} · DP: <strong className="tabular-nums">{formatRupiah(p.nominal_dp)}</strong> · Sisa COD (di luar aplikasi): <strong className="tabular-nums">{formatRupiah(p.sisa_cod)}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {p.status_dp === 'DP_SUKSES' ? (
                    <Link
                      href={`/pesanan/${p.id}/bill`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Lihat Surat / Bill DP
                    </Link>
                  ) : p.status_dp === 'MENUNGGU_DP' ? (
                    <Link
                      href={`/pesanan/${p.id}/bayar`}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Lanjutkan Bayar DP
                    </Link>
                  ) : (
                    <Link
                      href={`/produk/${p.produk_id}`}
                      className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      Lihat Item
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
