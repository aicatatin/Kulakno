'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useKulakno } from './KulaknoContext';

interface NavbarProps {
  namaToko: string;
  umkmNama?: string | null;
}

export function Navbar({ namaToko, umkmNama }: NavbarProps) {
  const { cartCount, setCartOpen } = useKulakno();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single wordmark */}
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-slate-50"
        >
          {namaToko}
        </Link>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Link
            href="/"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            Katalog
          </Link>
          <Link
            href="/favorit"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            Favorit
          </Link>
          <Link
            href="/bandingkan"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            Bandingkan
          </Link>
          <Link
            href="/tentang"
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            Tentang
          </Link>
          <Link
            href={umkmNama ? '/umkm/pesanan' : '/umkm/login'}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 dark:hover:text-white"
          >
            {umkmNama ? 'Akun UMKM' : 'Masuk UMKM'}
          </Link>
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Keranjang</span>
            {cartCount > 0 && (
              <span className="tabular-nums font-mono">({cartCount})</span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu navigasi"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden dark:border-slate-800 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="flex flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Katalog Kulakan
            </Link>
            <Link
              href="/favorit"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Belanja Rutin (Favorit)
            </Link>
            <Link
              href="/bandingkan"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Bandingkan 2 Item
            </Link>
            <Link
              href="/tentang"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Tentang Kulakno
            </Link>
            <Link
              href={umkmNama ? '/umkm/pesanan' : '/umkm/login'}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              {umkmNama ? `Akun: ${umkmNama}` : 'Daftar / Masuk UMKM'}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
