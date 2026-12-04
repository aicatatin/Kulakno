'use client';

import React from 'react';
import { Download, Printer } from 'lucide-react';
import { formatRupiah } from '@/lib/toko';
import type { PesananPo } from '@/lib/types';

export function PrintBillButton({ pesanan }: { pesanan: PesananPo }) {
  const handleDownloadTxt = () => {
    const lines = [
      'SURAT / BILL PEMBAYARAN DP PO — KULAKNO',
      '============================================',
      `No. Tagihan / Invoice : ${pesanan.kode_invoice}`,
      `Status Pembayaran DP  : ${pesanan.status_dp}`,
      `Tanggal / Waktu Bayar : ${pesanan.paid_at ? new Date(pesanan.paid_at).toLocaleString('id-ID') : '-'}`,
      `Metode Simulasi       : ${pesanan.metode_pembayaran}`,
      '--------------------------------------------',
      `ID UMKM               : ${pesanan.kode_umkm}`,
      `Nama UMKM             : ${pesanan.nama_umkm}`,
      `Pesan Apa             : ${pesanan.pesan_apa}`,
      `Jumlah                : ${pesanan.jumlah} slot`,
      `Supplier Siapa        : ${pesanan.supplier_siapa}`,
      '--------------------------------------------',
      `Total Harga Kulakan   : ${formatRupiah(pesanan.total_harga)}`,
      `Nominal DP Terbayar   : ${formatRupiah(pesanan.nominal_dp)}`,
      `Sisa Tagihan COD      : ${formatRupiah(pesanan.sisa_cod)}`,
      '--------------------------------------------',
      `Keterangan COD        : ${pesanan.keterangan_cod}`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pesanan.kode_invoice}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
      >
        <Printer className="h-3.5 w-3.5" />
        Cetak / Simpan PDF
      </button>
      <button
        type="button"
        onClick={handleDownloadTxt}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        <Download className="h-3.5 w-3.5" />
        Unduh Ringkasan Bill (.txt)
      </button>
    </div>
  );
}
