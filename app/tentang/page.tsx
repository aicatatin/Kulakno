import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, MapPin, Phone } from 'lucide-react';
import { getPengaturanToko } from '@/lib/data';
import { TOKO_DEFAULT } from '@/lib/toko';
import { WhatsAppCsButton } from '@/components/WhatsAppCsButton';

export const dynamic = 'force-dynamic';

export default async function TentangPage() {
  const pengaturan = await getPengaturanToko();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Kembali ke Katalog
      </Link>

      <div className="mt-4 rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Tentang Layanan · Buying Group UMKM
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {pengaturan.namaToko}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {TOKO_DEFAULT.deskripsiSingkat}
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <MapPin className="h-4 w-4 text-emerald-600" />
            <h2 className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              Titik Ambil / Gudang
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {pengaturan.alamat}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <Clock className="h-4 w-4 text-emerald-600" />
            <h2 className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              Jam Operasional
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {pengaturan.jamBuka}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <Phone className="h-4 w-4 text-emerald-600" />
            <h2 className="mt-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
              WhatsApp Koordinator CS
            </h2>
            <p className="mt-1 font-mono text-xs text-slate-700 dark:text-slate-300">
              +{pengaturan.nomorWa}
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Alur Pre-Order Kolektif, DP, dan Pelunasan COD
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <li>
              <strong className="text-slate-900 dark:text-slate-100">
                1. Daftar & Masuk Akun UMKM:
              </strong>{' '}
              Setiap peserta wajib memiliki akun UMKM terverifikasi untuk mencegah pesanan fiktif dan mendapatkan ID UMKM resmi.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">
                2. Kunci Slot PO & Simulasi Pembayaran DP:
              </strong>{' '}
              Pilih bahan baku atau kemasan sesuai sisa slot tersedia, lalu selesaikan simulasi pembayaran DP untuk menerbitkan surat/bill DP.
            </li>
            <li>
              <strong className="text-slate-900 dark:text-slate-100">
                3. Pelunasan Sisa via COD di Luar Aplikasi:
              </strong>{' '}
              Saat barang tiba dari supplier, koordinator Kulakno menghubungi UMKM untuk serah-terima dan pelunasan sisa tagihan secara COD di luar aplikasi.
            </li>
          </ol>

          <div className="mt-6 flex flex-wrap gap-3">
            <WhatsAppCsButton
              nomorWa={pengaturan.nomorWa}
              mode="modal"
              defaultTopik="tanya_status"
              label="Hubungi CS WhatsApp"
            />
            <Link
              href="/umkm/daftar"
              className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Daftar Akun UMKM
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
