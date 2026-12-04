'use client';

import React from 'react';
import Link from 'next/link';
import { Moon, Sun } from 'lucide-react';
import { useKulakno } from './KulaknoContext';
import { PWAInstallButton } from './PwaControls';
import { WhatsAppCsButton } from './WhatsAppCsButton';
import type { PengaturanToko } from '@/lib/types';

export function Footer({ pengaturan }: { pengaturan: PengaturanToko }) {
  const { theme, toggleTheme } = useKulakno();

  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <p className="text-base font-bold text-slate-900 dark:text-slate-50">
              {pengaturan.namaToko}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {pengaturan.alamat}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jam Operasional: {pengaturan.jamBuka}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Navigasi UMKM
              </p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>
                  <Link href="/" className="hover:underline">
                    Katalog PO
                  </Link>
                </li>
                <li>
                  <Link href="/favorit" className="hover:underline">
                    Belanja Rutin
                  </Link>
                </li>
                <li>
                  <Link href="/bandingkan" className="hover:underline">
                    Bandingkan Item
                  </Link>
                </li>
                <li>
                  <Link href="/tentang" className="hover:underline">
                    Tentang & Alur COD
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-slate-900 dark:text-slate-100">
                Akses Akun
              </p>
              <ul className="space-y-1.5 text-slate-600 dark:text-slate-400">
                <li>
                  <Link href="/umkm/login" className="hover:underline">
                    Masuk Akun UMKM
                  </Link>
                </li>
                <li>
                  <Link href="/umkm/daftar" className="hover:underline">
                    Daftar UMKM Baru
                  </Link>
                </li>
                <li>
                  <Link href="/umkm/pesanan" className="hover:underline">
                    Riwayat & Bill DP
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:underline">
                    Panel Admin
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Ubah mode tampilan"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-500" />
                    Mode Terang
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-slate-600" />
                    Mode Gelap
                  </>
                )}
              </button>
              <PWAInstallButton />
            </div>

            <WhatsAppCsButton
              nomorWa={pengaturan.nomorWa}
              mode="modal"
              defaultTopik="request_barang"
              label="Chat CS / Request Barang"
            />
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          © {new Date().getFullYear()} {pengaturan.namaToko}. Buying Group Kolektif UMKM — DP PO terverifikasi, pelunasan sisa via COD di luar aplikasi.
        </div>
      </div>
    </footer>
  );
}
