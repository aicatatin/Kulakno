'use client';

import React, { useActionState, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Heart,
  Minus,
  Package,
  Plus,
  Scale,
  Send,
  Share2,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import { formatRupiah } from '@/lib/toko';
import { slugify } from '@/lib/validators';
import { useKulakno } from './KulaknoContext';
import { WhatsAppCsButton } from './WhatsAppCsButton';
import {
  buatPesananPoAction,
  kirimUlasanAction,
  type OrderPoState,
  type ReviewActionState,
} from '@/app/produk/[id]/actions';
import type { Produk, Ulasan, UmkmProfile } from '@/lib/types';

interface ProductDetailClientProps {
  produk: Produk;
  nomorWa: string;
  umkm: UmkmProfile | null;
  ulasan: Ulasan[];
  rataRating: number;
}

export function ProductDetailClient({
  produk,
  nomorWa,
  umkm,
  ulasan,
  rataRating,
}: ProductDetailClientProps) {
  const {
    addToCart,
    isFavorit,
    toggleFavorit,
    compareIds,
    toggleCompare,
    recordRecentView,
    showToast,
  } = useKulakno();

  // US-36: Catat ke Terakhir dilihat
  useEffect(() => {
    recordRecentView(produk.id);
  }, [produk.id, recordRecentView]);

  // US-18: Galeri beberapa foto
  const fotos = useMemo(() => {
    const list = [
      ...(produk.foto_url ? [produk.foto_url] : []),
      ...(Array.isArray(produk.galeri_foto) ? produk.galeri_foto : []),
    ].filter((u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx);
    return list;
  }, [produk.foto_url, produk.galeri_foto]);

  const [activeFotoIdx, setActiveFotoIdx] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  // US-12 & US-48: Varian kemasan & jumlah slot
  const variants = produk.varian_produk ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    variants[0]?.id ?? ''
  );
  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? null;

  const hargaAktif = selectedVariant ? selectedVariant.harga : produk.harga;
  const hargaCoretAktif = selectedVariant
    ? selectedVariant.harga_coret
    : produk.harga_coret;
  const adaCoret =
    typeof hargaCoretAktif === 'number' && hargaCoretAktif > hargaAktif;

  const stokTersedia = produk.stok_slot;
  const habis = stokTersedia <= 0;
  const [jumlah, setJumlah] = useState(1);

  const totalEstimasi = hargaAktif * jumlah;
  const nominalDp = Math.max(
    1,
    Math.round((totalEstimasi * (produk.persen_dp || 30)) / 100)
  );
  const sisaCod = Math.max(0, totalEstimasi - nominalDp);

  // US-23: Bagikan / Salin link
  const [copied, setCopied] = useState(false);
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${produk.nama} — Kulakno`,
          text: `${produk.nama} (${formatRupiah(hargaAktif)}) di Kulakno`,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast('Link tersalin');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Salin URL langsung dari bilah alamat browser Anda.');
    }
  };

  // US-50: AI Q&A
  const [pertanyaan, setPertanyaan] = useState('');
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiError, setAiError] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const handleAskAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pertanyaan.trim()) return;
    setAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/tanya-produk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          produkId: produk.id,
          pertanyaan: pertanyaan.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiError(data?.error || 'Gagal menghubungi asisten AI.');
      } else {
        setAiAnswer(data?.answer || '');
      }
    } catch {
      setAiError('Koneksi ke asisten AI terputus. Silakan coba lagi.');
    } finally {
      setAiLoading(false);
    }
  };

  // US-38: Ulasan Server Action
  const [reviewState, reviewAction, reviewPending] = useActionState<
    ReviewActionState,
    FormData
  >(kirimUlasanAction, {});
  const [ratingInput, setRatingInput] = useState(5);

  // US-52: Pesan Slot PO Server Action
  const [orderState, orderAction, orderPending] = useActionState<
    OrderPoState,
    FormData
  >(buatPesananPoAction, {});

  const katSlug = produk.kategori_rel?.slug || slugify(produk.kategori || 'umum');
  const activeFoto = fotos[activeFotoIdx] || '';
  const fav = isFavorit(produk.id);
  const compared = compareIds.includes(produk.id);

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Galeri Foto Produk (US-18) */}
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
            {activeFoto && !imgFailed ? (
              <img
                src={activeFoto}
                alt={produk.nama}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                <Package className="h-12 w-12" />
                <span className="text-xs font-medium">{produk.nama}</span>
              </div>
            )}
          </div>

          {fotos.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {fotos.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => {
                    setActiveFotoIdx(idx);
                    setImgFailed(false);
                  }}
                  className={`h-16 w-20 overflow-hidden rounded-lg border-2 transition-colors ${
                    idx === activeFotoIdx
                      ? 'border-emerald-600'
                      : 'border-slate-200 opacity-75 hover:opacity-100 dark:border-slate-800'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${produk.nama} foto ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modul Pemesanan & Spesifikasi */}
        <div className="lg:col-span-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <Link
                  href={`/kategori/${katSlug}`}
                  className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  {produk.kategori || 'Umum'}
                </Link>
                {produk.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {produk.badge}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span
                  className={`font-semibold tabular-nums ${
                    habis
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {habis ? 'Habis / Slot Penuh' : `Sisa ${stokTersedia} slot PO`}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Link tersalin
                    </>
                  ) : (
                    <>
                      <Share2 className="h-3.5 w-3.5" />
                      Bagikan
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavorit(produk.id)}
                  aria-label="Favoritkan"
                  className={`rounded-lg border p-1.5 ${
                    fav
                      ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(produk.id)}
                  aria-label="Bandingkan"
                  className={`rounded-lg border p-1.5 ${
                    compared
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-400'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Scale className="h-4 w-4" />
                </button>
              </div>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-50">
              {produk.nama}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {formatRupiah(hargaAktif)}
              </span>
              {adaCoret && (
                <span className="text-sm tabular-nums text-slate-400 line-through dark:text-slate-500">
                  {formatRupiah(hargaCoretAktif)}
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                / {selectedVariant ? selectedVariant.nama_varian : produk.satuan}
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
              Supplier: <strong className="text-slate-900 dark:text-slate-200">{produk.supplier_nama}</strong>
              {ulasan.length > 0 && (
                <>
                  {' · '}
                  <span className="font-medium text-amber-600 dark:text-amber-400">
                    ★ {rataRating} ({ulasan.length} ulasan)
                  </span>
                </>
              )}
            </p>

            {/* Pilihan Varian Kemasan (US-48) */}
            {variants.length > 0 && (
              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pilih Varian / Paket Kemasan:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        selectedVariantId === v.id
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {v.nama_varian} · {formatRupiah(v.harga)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pemilih Jumlah Slot & Estimasi DP / COD (US-12, US-52) */}
            {!habis ? (
              <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Jumlah Slot PO
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700">
                    <button
                      type="button"
                      onClick={() => setJumlah((q) => Math.max(1, q - 1))}
                      aria-label="Kurangi jumlah slot"
                      className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50">
                      {jumlah}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setJumlah((q) => Math.min(stokTersedia, q + 1))
                      }
                      disabled={jumlah >= stokTersedia}
                      aria-label="Tambah jumlah slot"
                      className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-lg bg-slate-50 p-3.5 text-xs dark:bg-slate-950">
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600 dark:text-slate-400">
                      Total Harga Kulakan ({jumlah} slot)
                    </span>
                    <span className="font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatRupiah(totalEstimasi)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-600 dark:text-slate-400">
                      DP PO ({produk.persen_dp}% dibayar simulasi)
                    </span>
                    <span className="font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                      {formatRupiah(nominalDp)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 mt-1 dark:border-slate-800">
                    <span className="text-slate-600 dark:text-slate-400">
                      Pelunasan Sisa (COD di luar aplikasi)
                    </span>
                    <span className="font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                      {formatRupiah(sisaCod)}
                    </span>
                  </div>
                </div>

                {orderState.error && (
                  <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:bg-red-950/50 dark:text-red-300">
                    {orderState.error}
                  </p>
                )}

                <div className="mt-4 space-y-2.5">
                  {/* Pesan Slot PO & Simulasi Pembayaran DP (US-51, US-52) */}
                  <form action={orderAction}>
                    <input type="hidden" name="produk_id" value={produk.id} />
                    <input
                      type="hidden"
                      name="varian_id"
                      value={selectedVariant?.id ?? ''}
                    />
                    <input type="hidden" name="jumlah" value={jumlah} />
                    <button
                      type="submit"
                      disabled={orderPending}
                      className="w-full rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {orderPending
                        ? 'Memproses Draf PO...'
                        : umkm
                          ? `Pesan Slot PO (${umkm.kode_umkm}) & Bayar DP`
                          : 'Masuk UMKM & Pesan Slot PO'}
                    </button>
                  </form>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() =>
                        addToCart({
                          produkId: produk.id,
                          nama: produk.nama,
                          varianId: selectedVariant?.id ?? null,
                          varianNama: selectedVariant?.nama_varian ?? '',
                          harga: hargaAktif,
                          fotoUrl: activeFoto,
                          supplierNama: produk.supplier_nama,
                          stokSlot: stokTersedia,
                          jumlah,
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Tambah ke Keranjang
                    </button>

                    <WhatsAppCsButton
                      nomorWa={nomorWa}
                      produkId={produk.id}
                      produkNama={produk.nama}
                      produkHarga={hargaAktif}
                      varianNama={selectedVariant?.nama_varian ?? ''}
                      jumlah={jumlah}
                      mode="direct"
                      label="Pesan via WhatsApp"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-lg border border-red-200 bg-red-50/70 p-4 dark:border-red-900/60 dark:bg-red-950/30">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                  Habis / Slot Penuh
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Slot PO untuk item ini sedang penuh. Hubungi CS Kulakno untuk tanya jadwal gelombang berikutnya atau ajukan request barang lain.
                </p>
                <div className="mt-3">
                  <WhatsAppCsButton
                    nomorWa={nomorWa}
                    produkId={produk.id}
                    produkNama={produk.nama}
                    mode="modal"
                    defaultTopik="tanya_status"
                    label="Chat CS WhatsApp (Tanya Status / Request)"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  />
                </div>
              </div>
            )}

            <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Deskripsi & Spesifikasi Item
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {produk.deskripsi || 'Belum ada deskripsi spesifikasi untuk item ini.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bagian Asisten AI Tanya Jawab Item & Ulasan UMKM */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Tanya Jawab AI Produk (US-50) */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Tanya Spesifikasi Produk (AI)
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tanyakan kemasan, harga varian, ketentuan DP, atau sisa slot berdasarkan data item ini (maks. 300 karakter).
          </p>

          <form onSubmit={handleAskAi} className="mt-4 space-y-3">
            <textarea
              rows={3}
              maxLength={300}
              value={pertanyaan}
              onChange={(e) => setPertanyaan(e.target.value)}
              placeholder="Contoh: Berapa minimal DP untuk 2 slot dan pelunasannya bagaimana?"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs tabular-nums text-slate-400">
                {pertanyaan.length}/300
              </span>
              <button
                type="submit"
                disabled={aiLoading || pertanyaan.trim().length < 3}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                <Send className="h-3.5 w-3.5" />
                {aiLoading ? 'Memproses...' : 'Tanya Asisten'}
              </button>
            </div>
          </form>

          {aiError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
              {aiError}
            </p>
          )}
          {aiAnswer && (
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
              {aiAnswer}
            </div>
          )}
        </section>

        {/* Ulasan & Rating Kualitas Barang (US-38) */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Ulasan Kualitas Barang UMKM
            </h2>
            <span className="text-xs font-semibold text-amber-600 tabular-nums dark:text-amber-400">
              {ulasan.length > 0
                ? `Rata-rata ${rataRating} / 5 (${ulasan.length} ulasan)`
                : 'Belum ada ulasan'}
            </span>
          </div>

          <form
            action={reviewAction}
            className="mt-4 space-y-3 border-b border-slate-200 pb-6 dark:border-slate-800"
          >
            <input type="hidden" name="produk_id" value={produk.id} />
            <input type="hidden" name="rating" value={ratingInput} />
            {/* Honeypot anti-spam field */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Nama Pemesan / Pengulas
                </label>
                <input
                  type="text"
                  name="nama_pengulas"
                  required
                  maxLength={80}
                  defaultValue={umkm?.nama_pemilik ?? ''}
                  placeholder="Nama Anda"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Nama UMKM (Opsional)
                </label>
                <input
                  type="text"
                  name="nama_umkm"
                  maxLength={100}
                  defaultValue={umkm?.nama_umkm ?? ''}
                  placeholder="Contoh: Bakery Nusantara"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Rating Kualitas (1–5)
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingInput(star)}
                    aria-label={`Beri ${star} bintang`}
                    className="rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= ratingInput
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Komentar Kualitas Barang & Kemasan
              </label>
              <textarea
                name="komentar"
                required
                minLength={5}
                maxLength={600}
                rows={2}
                placeholder="Bagikan pengalaman kualitas bahan, kesesuaian takaran, atau kondisi kemasan saat tiba..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            {reviewState.error && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {reviewState.error}
              </p>
            )}
            {reviewState.message && (
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {reviewState.message}
              </p>
            )}

            <button
              type="submit"
              disabled={reviewPending}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {reviewPending ? 'Mengirim...' : 'Kirim Ulasan'}
            </button>
          </form>

          <div className="mt-5 space-y-4">
            {ulasan.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Jadilah UMKM pertama yang memberi ulasan untuk produk ini.
              </p>
            ) : (
              ulasan.map((u) => (
                <div
                  key={u.id}
                  className="border-b border-slate-100 pb-3 last:border-b-0 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {u.nama_pengulas}
                      {u.nama_umkm ? ` · ${u.nama_umkm}` : ''}
                    </p>
                    <span className="text-xs font-semibold text-amber-600 tabular-nums dark:text-amber-400">
                      {'★'.repeat(u.rating)} ({u.rating}/5)
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {u.komentar}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
