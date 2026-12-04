'use client';

import React, { useActionState, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, CreditCard, ShieldAlert, XCircle } from 'lucide-react';
import { formatRupiah } from '@/lib/toko';
import {
  selesaikanSimulasiDpAction,
  type BayarDpState,
} from '@/app/pesanan/[id]/bayar/actions';
import type { PesananPo } from '@/lib/types';

const METODE_BAYAR = [
  {
    id: 'VA_BCA_SIMULASI',
    nama: 'Virtual Account BCA (Simulasi Midtrans)',
    kodeVa: '8077 0812 3456 7890',
  },
  {
    id: 'VA_MANDIRI_SIMULASI',
    nama: 'Mandiri Bill Payment (Simulasi Midtrans)',
    kodeVa: '8902 1004 5521 9012',
  },
  {
    id: 'QRIS_SIMULASI',
    nama: 'QRIS Kulakno (Simulasi Gateway)',
    kodeVa: 'QRIS-KLK-SIM-2026',
  },
];

export function DpSimulatorClient({ pesanan }: { pesanan: PesananPo }) {
  const [metode, setMetode] = useState(METODE_BAYAR[0].id);
  const [state, action, pending] = useActionState<BayarDpState, FormData>(
    selesaikanSimulasiDpAction,
    {}
  );

  const selectedMethod =
    METODE_BAYAR.find((m) => m.id === metode) ?? METODE_BAYAR[0];

  const isDone = pesanan.status_dp === 'DP_SUKSES';
  const isClosed =
    pesanan.status_dp === 'DIBATALKAN' || pesanan.status_dp === 'GAGAL';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              {pesanan.kode_invoice}
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-50">
              Simulasi Pembayaran DP PO Kulakan
            </h1>
          </div>
          <span className="rounded-lg bg-slate-100 px-3 py-1.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Status: {pesanan.status_dp}
          </span>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <dt className="text-slate-500 dark:text-slate-400">Identitas UMKM</dt>
            <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {pesanan.kode_umkm} · {pesanan.nama_umkm}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950">
            <dt className="text-slate-500 dark:text-slate-400">Supplier</dt>
            <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {pesanan.supplier_siapa}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-950 sm:col-span-2">
            <dt className="text-slate-500 dark:text-slate-400">Item & Jumlah Slot PO</dt>
            <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
              {pesanan.pesan_apa} — <span className="tabular-nums">{pesanan.jumlah} slot</span> × {formatRupiah(pesanan.harga_satuan)}
            </dd>
          </div>
        </dl>

        <div className="mt-5 rounded-lg border border-slate-200 p-4 text-sm dark:border-slate-800">
          <div className="flex justify-between py-1">
            <span className="text-slate-600 dark:text-slate-400">Total Harga Kulakan</span>
            <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatRupiah(pesanan.total_harga)}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              Nominal DP Dibayar Sekarang
            </span>
            <span className="text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
              {formatRupiah(pesanan.nominal_dp)}
            </span>
          </div>
          <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-xs dark:border-slate-800">
            <span className="text-slate-600 dark:text-slate-400">
              Sisa Tagihan (Pelunasan COD di luar aplikasi)
            </span>
            <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {formatRupiah(pesanan.sisa_cod)}
            </span>
          </div>
        </div>

        {state.error && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{state.error}</span>
          </div>
        )}

        {isDone ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              Pembayaran DP sudah sukses diproses dan slot PO Anda telah dikunci.
            </p>
            <Link
              href={`/pesanan/${pesanan.id}/bill`}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Buka Surat / Bill DP
            </Link>
          </div>
        ) : isClosed ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Pesanan ini berstatus <strong>{pesanan.status_dp}</strong>. Silakan buat pesanan slot baru dari halaman produk.
            </p>
            <Link
              href={`/produk/${pesanan.produk_id}`}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600"
            >
              Kembali ke Produk
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Pilih Simulasi Kanal Pembayaran (ala Midtrans / Transfer Bank):
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2.5">
                {METODE_BAYAR.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetode(m.id)}
                    className={`flex items-center justify-between rounded-lg border p-3 text-left text-xs transition-colors ${
                      metode === m.id
                        ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                      <CreditCard className="h-4 w-4 text-emerald-600" />
                      {m.nama}
                    </span>
                    <span className="font-mono text-slate-500 dark:text-slate-400">
                      {m.kodeVa}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              <strong>Mode Simulasi Payment Gateway:</strong> Nomor rekening / VA{' '}
              <span className="font-mono">{selectedMethod.kodeVa}</span> bersifat simulasi pengujian. Tekan tombol sukses di bawah untuk menguji pengurangan slot otomatis dan penerbitan Surat / Bill DP.
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              <form action={action} className="flex-1">
                <input type="hidden" name="pesanan_id" value={pesanan.id} />
                <input type="hidden" name="metode" value={metode} />
                <input type="hidden" name="keputusan" value="sukses" />
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {pending ? 'Memproses...' : 'Simulasikan Bayar DP Sukses (Settlement)'}
                </button>
              </form>

              <form action={action}>
                <input type="hidden" name="pesanan_id" value={pesanan.id} />
                <input type="hidden" name="metode" value={metode} />
                <input type="hidden" name="keputusan" value="batal" />
                <button
                  type="submit"
                  disabled={pending}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <XCircle className="h-4 w-4 text-red-500" />
                  Batalkan / Simulasi Gagal
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
