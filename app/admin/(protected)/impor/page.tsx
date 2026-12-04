'use client';

import React, { useActionState } from 'react';
import { FileSpreadsheet } from 'lucide-react';
import {
  imporCsvProdukAction,
  type CsvImportState,
} from '@/app/admin/(protected)/actions';

export default function AdminImporCsvPage() {
  const [state, action, pending] = useActionState<CsvImportState, FormData>(
    imporCsvProdukAction,
    {}
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Impor Item Kulakan dari CSV
        </h1>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          Unggah daftar penawaran barang & harga dari supplier sekaligus dalam format CSV.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="rounded-lg bg-slate-50 p-4 text-xs dark:bg-slate-950">
          <p className="font-semibold text-slate-800 dark:text-slate-200">
            Format Header CSV yang Didukung:
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
            nama,kategori,harga,harga_coret,stok_slot,persen_dp,supplier_nama,satuan,badge,deskripsi,foto_url
          </p>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Kolom wajib: <strong>nama</strong> dan <strong>harga</strong> (angka positif). Baris yang tidak valid akan dilaporkan nomor barisnya, sementara baris yang valid tetap disimpan.
          </p>
        </div>

        <form action={action} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Pilih File CSV (maks. 2 MB)
            </label>
            <input
              type="file"
              name="csv_file"
              accept=".csv,text/csv"
              required
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:file:bg-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4" />
            {pending ? 'Memproses CSV...' : 'Proses & Impor CSV'}
          </button>
        </form>

        {state.error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {state.error}
          </div>
        )}

        {(state.berhasil !== undefined || state.gagal !== undefined) && (
          <div className="mt-5 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-950">
            <p className="font-bold text-slate-900 dark:text-slate-100">
              Ringkasan Impor CSV: {state.berhasil ?? 0} berhasil disimpan ·{' '}
              {state.gagal ?? 0} baris gagal
            </p>
            {state.detailGagal && state.detailGagal.length > 0 && (
              <ul className="space-y-1 text-red-600 dark:text-red-400">
                {state.detailGagal.map((err, idx) => (
                  <li key={idx}>
                    Baris {err.baris}: {err.pesan}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
