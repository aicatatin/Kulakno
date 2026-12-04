'use client';

import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import {
  TOPIK_WA_INSPIRASI,
  buatTemplateCsWa,
  buatUrlWhatsApp,
  formatRupiah,
} from '@/lib/toko';

interface WhatsAppCsButtonProps {
  nomorWa: string;
  produkId?: string;
  produkNama?: string;
  produkHarga?: number;
  varianNama?: string;
  jumlah?: number;
  label?: string;
  mode?: 'direct' | 'modal';
  defaultTopik?: 'request_barang' | 'tanya_status' | 'kendala_lain';
  className?: string;
}

export function catatKlikWa(payload: {
  produkId?: string;
  produkNama?: string;
  topik?: string;
}) {
  try {
    fetch('/api/klik-wa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

export function WhatsAppCsButton({
  nomorWa,
  produkId,
  produkNama,
  produkHarga,
  varianNama,
  jumlah = 1,
  label = 'Pesan via WhatsApp',
  mode = 'direct',
  defaultTopik = 'tanya_status',
  className = '',
}: WhatsAppCsButtonProps) {
  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState('');
  const [umkm, setUmkm] = useState('');
  const [topikId, setTopikId] = useState<string>(defaultTopik);
  const [kebutuhan, setKebutuhan] = useState(() => {
    const found = TOPIK_WA_INSPIRASI.find((t) => t.id === defaultTopik);
    return found ? found.template : '';
  });

  const handleDirectClick = () => {
    catatKlikWa({
      produkId,
      produkNama: produkNama || 'CS Umum',
      topik: produkNama ? 'pesan_produk' : 'cs_umum',
    });

    const pesan = buatTemplateCsWa({
      produkNama,
      produkHarga,
      varianNama,
      jumlah,
      kebutuhan: produkNama
        ? `Pesan / tanya item ${produkNama}${varianNama ? ` (${varianNama})` : ''} sebanyak ${jumlah} slot (${formatRupiah((produkHarga ?? 0) * jumlah)})`
        : undefined,
    });

    const url = buatUrlWhatsApp(nomorWa, pesan);
    window.location.assign(url);
  };

  const handleModalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    catatKlikWa({
      produkId,
      produkNama: produkNama || 'CS Umum',
      topik: topikId,
    });

    const pesan = buatTemplateCsWa({
      nama: nama.trim() || '[Isi Nama Anda]',
      umkm: umkm.trim() || '[Isi Nama UMKM / Usaha Anda]',
      kebutuhan: kebutuhan.trim(),
      produkNama,
      produkHarga,
      varianNama,
      jumlah,
    });

    setOpen(false);
    const url = buatUrlWhatsApp(nomorWa, pesan);
    window.location.assign(url);
  };

  if (mode === 'direct') {
    const directUrl = buatUrlWhatsApp(
      nomorWa,
      buatTemplateCsWa({
        produkNama,
        produkHarga,
        varianNama,
        jumlah,
        kebutuhan: produkNama
          ? `Pesan / tanya item ${produkNama}${varianNama ? ` (${varianNama})` : ''} sebanyak ${jumlah} slot`
          : undefined,
      })
    );

    return (
      <a
        href={directUrl}
        onClick={(e) => {
          e.preventDefault();
          handleDirectClick();
        }}
        className={
          className ||
          'inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:border-emerald-500 dark:bg-slate-900 dark:text-emerald-400 dark:hover:bg-slate-800'
        }
      >
        <MessageCircle className="h-4 w-4 shrink-0" />
        <span className="whitespace-nowrap">{label}</span>
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800'
        }
      >
        <MessageCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span className="whitespace-nowrap">{label}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wa-cs-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="wa-cs-title"
                  className="text-lg font-bold text-slate-900 dark:text-slate-50"
                >
                  Hubungi CS Kulakno via WhatsApp
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Isi Nama, UMKM, dan Kebutuhan agar koordinator bisa segera memproses permintaan Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup dialog CS"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleModalSubmit} className="mt-5 space-y-4">
              <div>
                <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  Inspirasi topik kebutuhan:
                </p>
                <div className="flex flex-wrap gap-2">
                  {TOPIK_WA_INSPIRASI.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTopikId(t.id);
                        setKebutuhan(t.template);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        topikId === t.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Nama Anda
                  </label>
                  <input
                    type="text"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    placeholder="Contoh: Ibu Sari"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Nama UMKM / Usaha
                  </label>
                  <input
                    type="text"
                    value={umkm}
                    onChange={(e) => setUmkm(e.target.value)}
                    placeholder="Contoh: Warung Kopi Jaya"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Kebutuhan
                </label>
                <textarea
                  rows={3}
                  value={kebutuhan}
                  onChange={(e) => setKebutuhan(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Buka WhatsApp CS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
