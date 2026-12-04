import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { getUmkmSession } from '@/lib/auth';
import { getPengaturanToko } from '@/lib/data';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { formatRupiah } from '@/lib/toko';
import { isValidUuid } from '@/lib/validators';
import { PrintBillButton } from '@/components/PrintBillButton';
import type { PesananPo } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function BillDpPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const umkm = await getUmkmSession();
  if (!umkm) {
    redirect(`/umkm/login?next=${encodeURIComponent(`/pesanan/${id}/bill`)}`);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    notFound();
  }

  const [{ data: row }, pengaturan] = await Promise.all([
    admin
      .from('pesanan_po')
      .select('*')
      .eq('id', id)
      .eq('umkm_id', umkm.id)
      .maybeSingle(),
    getPengaturanToko(),
  ]);

  if (!row) {
    notFound();
  }

  const pesanan = row as PesananPo;
  if (pesanan.status_dp !== 'DP_SUKSES') {
    redirect(`/pesanan/${pesanan.id}/bayar`);
  }

  const paidDate = pesanan.paid_at
    ? new Date(pesanan.paid_at).toLocaleString('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
      })
    : '-';

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/umkm/pesanan"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Riwayat Pesanan UMKM
        </Link>

        <PrintBillButton pesanan={pesanan} />
      </div>

      {/* Dokumen Surat / Bill DP (US-53) */}
      <article className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
              Surat Bukti & Bill Pembayaran DP PO
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-50">
              {pengaturan.namaToko}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {pengaturan.alamat}
            </p>
          </div>

          <div className="text-left sm:text-right">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              DP TERBAYAR (SIMULASI)
            </div>
            <p className="mt-2 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
              {pesanan.kode_invoice}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {paidDate}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Identitas Pemesan (UMKM)
            </p>
            <dl className="mt-2 space-y-1 text-sm">
              <div>
                <span className="text-slate-500 dark:text-slate-400">ID UMKM: </span>
                <strong className="font-mono text-slate-900 dark:text-slate-100">
                  {pesanan.kode_umkm}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Nama UMKM: </span>
                <strong className="text-slate-900 dark:text-slate-100">
                  {pesanan.nama_umkm}
                </strong>
              </div>
            </dl>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Detail Pelaksanaan PO
            </p>
            <dl className="mt-2 space-y-1 text-sm">
              <div>
                <span className="text-slate-500 dark:text-slate-400">Supplier Siapa: </span>
                <strong className="text-slate-900 dark:text-slate-100">
                  {pesanan.supplier_siapa}
                </strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Metode DP: </span>
                <strong className="font-mono text-xs text-slate-900 dark:text-slate-100">
                  {pesanan.metode_pembayaran}
                </strong>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Pesan Apa (Item / Paket)</th>
                <th className="px-4 py-3 text-right">Jumlah</th>
                <th className="px-4 py-3 text-right">Harga Satuan</th>
                <th className="px-4 py-3 text-right">Total Harga</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {pesanan.pesan_apa}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                  {pesanan.jumlah} slot
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                  {formatRupiah(pesanan.harga_satuan)}
                </td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatRupiah(pesanan.total_harga)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-col items-end space-y-1.5 text-sm">
          <div className="flex w-full max-w-xs justify-between">
            <span className="text-slate-600 dark:text-slate-400">Nominal DP Terbayar</span>
            <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatRupiah(pesanan.nominal_dp)}
            </span>
          </div>
          <div className="flex w-full max-w-xs justify-between border-t border-slate-200 pt-2 dark:border-slate-800">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Sisa Tagihan COD
            </span>
            <span className="text-base font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {formatRupiah(pesanan.sisa_cod)}
            </span>
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <p className="font-bold">Keterangan Pelunasan COD di Luar Aplikasi:</p>
          <p className="mt-1">
            {pesanan.keterangan_cod} Tunjukkan nomor tagihan{' '}
            <span className="font-mono font-semibold">{pesanan.kode_invoice}</span>{' '}
            dan ID UMKM <span className="font-mono font-semibold">{pesanan.kode_umkm}</span>{' '}
            kepada koordinator {pengaturan.namaToko} saat serah-terima barang di {pengaturan.alamat}.
          </p>
        </div>
      </article>
    </div>
  );
}
