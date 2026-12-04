'use client';

import React from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useKulakno } from './KulaknoContext';
import { buatUrlWhatsApp, formatRupiah } from '@/lib/toko';
import { catatKlikWa } from './WhatsAppCsButton';

export function CartDrawer({ nomorWa }: { nomorWa: string }) {
  const {
    cart,
    cartTotal,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useKulakno();

  if (!cartOpen) return null;

  const handlePesanSemuaWa = () => {
    if (cart.length === 0) return;

    catatKlikWa({
      produkNama: `Rekap Keranjang (${cart.length} item)`,
      topik: 'keranjang_wa',
    });

    const barisItem = cart
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.nama}${item.varianNama ? ` (${item.varianNama})` : ''} — ${
            item.jumlah
          } slot × ${formatRupiah(item.harga)} = ${formatRupiah(
            item.harga * item.jumlah
          )}`
      )
      .join('\n');

    const pesan = [
      'Halo CS Kulakno, saya ingin mengirim rekap kulakan dari keranjang:',
      '- Nama: [Isi Nama Anda]',
      '- UMKM: [Isi Nama UMKM / Usaha Anda]',
      '- Kebutuhan: Rekap pesanan keranjang kulakan:',
      barisItem,
      `Total Estimasi: ${formatRupiah(cartTotal)}`,
    ].join('\n');

    const url = buatUrlWhatsApp(nomorWa, pesan);
    window.location.assign(url);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Kulakan"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Keranjang Kulakan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Tutup keranjang"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-10 w-10 text-slate-300 dark:text-slate-700" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                Keranjang kulakan masih kosong
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Tambahkan bahan baku atau kemasan dari katalog untuk dikirim sekaligus ke WhatsApp CS.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200 dark:divide-slate-800">
              {cart.map((item) => (
                <li key={item.key} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.nama}
                      </p>
                      {item.varianNama && (
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          Varian: {item.varianNama}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                        {formatRupiah(item.harga)} / slot
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Hapus ${item.nama}`}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.jumlah - 1)}
                        aria-label="Kurangi jumlah"
                        className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-8 px-2 text-center text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {item.jumlah}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.jumlah + 1)}
                        disabled={item.jumlah >= item.stokSlot}
                        aria-label="Tambah jumlah"
                        className="px-2.5 py-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50">
                      {formatRupiah(item.harga * item.jumlah)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">
                Total Estimasi Kulakan
              </span>
              <span className="text-lg font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {formatRupiah(cartTotal)}
              </span>
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handlePesanSemuaWa}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" />
                Pesan Semua via WhatsApp
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Kosongkan Keranjang
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
