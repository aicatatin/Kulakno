import React from 'react';
import { Download } from 'lucide-react';
import { requireAdminPage } from '@/lib/auth';
import { getAdminPesananPoList } from '@/lib/data';
import { formatRupiah } from '@/lib/toko';

export const dynamic = 'force-dynamic';

export default async function AdminPesananPage() {
  await requireAdminPage();
  const pesananList = await getAdminPesananPoList();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            Daftar Pesanan PO & Pemesan UMKM
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Menampilkan pesanan slot PO yang masuk beserta status DP. Pelunasan sisa tagihan dilakukan secara COD di luar aplikasi.
          </p>
        </div>

        <a
          href="/api/admin/ekspor-pesanan"
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          <Download className="h-3.5 w-3.5" />
          Ekspor CSV Pemesan PO
        </a>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        <strong>Catatan COD di Luar Aplikasi:</strong> Aplikasi hanya memproses penguncian slot PO dan simulasi DP. Serah-terima barang dan pelunasan sisa tagihan COD diselesaikan langsung di luar aplikasi bersama koordinator.
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        {pesananList.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada pesanan PO masuk dari UMKM.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 pr-3 font-semibold">Invoice</th>
                  <th className="py-2.5 pr-3 font-semibold">ID UMKM</th>
                  <th className="py-2.5 pr-3 font-semibold">Nama UMKM</th>
                  <th className="py-2.5 pr-3 font-semibold">Pesan Apa</th>
                  <th className="py-2.5 pr-3 font-semibold text-right">Jumlah</th>
                  <th className="py-2.5 pr-3 font-semibold">Supplier Siapa</th>
                  <th className="py-2.5 pr-3 font-semibold text-right">DP</th>
                  <th className="py-2.5 pr-3 font-semibold text-right">Sisa COD</th>
                  <th className="py-2.5 font-semibold">Status & Keterangan COD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pesananList.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {p.kode_invoice}
                    </td>
                    <td className="py-3 pr-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {p.kode_umkm}
                    </td>
                    <td className="py-3 pr-3 font-medium text-slate-900 dark:text-slate-100">
                      {p.nama_umkm}
                    </td>
                    <td className="py-3 pr-3 text-slate-700 dark:text-slate-300">
                      {p.pesan_apa}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {p.jumlah} slot
                    </td>
                    <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">
                      {p.supplier_siapa}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {formatRupiah(p.nominal_dp)}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatRupiah(p.sisa_cod)}
                    </td>
                    <td className="py-3">
                      <span
                        className={`font-semibold ${
                          p.status_dp === 'DP_SUKSES'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : p.status_dp === 'MENUNGGU_DP'
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {p.status_dp}
                      </span>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Pelunasan COD di luar aplikasi
                      </p>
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
