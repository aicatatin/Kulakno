'use client';

import React, { useActionState, useState } from 'react';
import Link from 'next/link';
import { Plus, Sparkles, Trash2, Upload } from 'lucide-react';
import {
  simpanProdukAction,
  type ProdukFormState,
} from '@/app/admin/(protected)/actions';
import type { Kategori, Produk } from '@/lib/types';

interface VariantDraft {
  nama_varian: string;
  harga: string;
  harga_coret: string;
}

interface AdminProductFormProps {
  produk?: Produk | null;
  kategoriList: Kategori[];
}

export function AdminProductForm({
  produk,
  kategoriList,
}: AdminProductFormProps) {
  const [state, action, pending] = useActionState<ProdukFormState, FormData>(
    simpanProdukAction,
    {}
  );

  const v = state.values;
  const [nama, setNama] = useState(v?.nama ?? produk?.nama ?? '');
  const [kategoriId, setKategoriId] = useState(
    v?.kategori_id ?? produk?.kategori_id ?? kategoriList[0]?.id ?? ''
  );
  const [satuan, setSatuan] = useState(
    v?.satuan ?? produk?.satuan ?? 'Paket / Slot'
  );
  const [supplierNama, setSupplierNama] = useState(
    v?.supplier_nama ?? produk?.supplier_nama ?? ''
  );
  const [deskripsi, setDeskripsi] = useState(
    v?.deskripsi ?? produk?.deskripsi ?? ''
  );
  const [fotoUrl, setFotoUrl] = useState(
    v?.foto_url ?? produk?.foto_url ?? ''
  );
  const [galeriText, setGaleriText] = useState(
    v?.galeri_foto ??
      (Array.isArray(produk?.galeri_foto) ? produk.galeri_foto.join('\n') : '')
  );

  // Varian kemasan (US-48)
  const [variants, setVariants] = useState<VariantDraft[]>(() => {
    if (v?.varian_json) {
      try {
        return JSON.parse(v.varian_json);
      } catch {}
    }
    return (produk?.varian_produk ?? []).map((item) => ({
      nama_varian: item.nama_varian,
      harga: String(item.harga),
      harga_coret: item.harga_coret ? String(item.harga_coret) : '',
    }));
  });

  // US-14: AI Deskripsi
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState('');

  const handleGenerateAi = async () => {
    setAiMessage('');
    if (!nama.trim()) {
      setAiMessage('Isi nama item kulakan terlebih dahulu.');
      return;
    }
    setAiLoading(true);
    const selectedKat =
      kategoriList.find((k) => k.id === kategoriId)?.nama ?? 'Umum';
    try {
      const res = await fetch('/api/admin/ai-deskripsi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama: nama.trim(),
          kategori: selectedKat,
          satuan: satuan.trim(),
          supplier: supplierNama.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAiMessage(data?.error || 'Gagal menghasilkan deskripsi AI.');
      } else if (data?.text) {
        setDeskripsi(data.text);
        setAiMessage('Deskripsi otomatis berhasil diisi.');
      }
    } catch {
      setAiMessage('Koneksi gagal saat menghubungi AI.');
    } finally {
      setAiLoading(false);
    }
  };

  // US-29: Upload Foto ke Supabase Storage
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadMsg('');

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadMsg('Format file harus JPG, PNG, atau WebP.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadMsg('Ukuran gambar maksimal 3 MB.');
      return;
    }

    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadMsg(data?.error || 'Gagal mengunggah gambar.');
      } else if (data?.url) {
        if (!fotoUrl) setFotoUrl(data.url);
        setGaleriText((prev) =>
          prev.trim() ? `${prev.trim()}\n${data.url}` : data.url
        );
        setUploadMsg('Foto berhasil diunggah ke Supabase Storage.');
      }
    } catch {
      setUploadMsg('Gagal terhubung ke endpoint unggah foto.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form
      action={action}
      className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      {produk?.id && <input type="hidden" name="id" value={produk.id} />}
      <input type="hidden" name="varian_json" value={JSON.stringify(variants)} />

      {state.error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Nama Item Kulakan *
          </label>
          <input
            type="text"
            name="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Contoh: Tepung Terigu Protein Tinggi 25kg"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {state.fieldErrors?.nama && (
            <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {state.fieldErrors.nama}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Kategori *
          </label>
          <select
            name="kategori_id"
            value={kategoriId}
            onChange={(e) => setKategoriId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {kategoriList.length === 0 ? (
              <option value="">Umum</option>
            ) : (
              kategoriList.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Supplier *
          </label>
          <input
            type="text"
            name="supplier_nama"
            value={supplierNama}
            onChange={(e) => setSupplierNama(e.target.value)}
            placeholder="Contoh: PT Bogasari Distribusi Surabaya"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Harga Kulakan (Rp) *
          </label>
          <input
            type="number"
            name="harga"
            min={1}
            defaultValue={v?.harga ?? produk?.harga ?? ''}
            placeholder="225000"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {state.fieldErrors?.harga && (
            <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {state.fieldErrors.harga}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Harga Pembanding / Coret (Rp, Opsional)
          </label>
          <input
            type="number"
            name="harga_coret"
            min={1}
            defaultValue={v?.harga_coret ?? produk?.harga_coret ?? ''}
            placeholder="260000"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {state.fieldErrors?.harga_coret && (
            <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {state.fieldErrors.harga_coret}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Sisa Slot PO Tersedia *
          </label>
          <input
            type="number"
            name="stok_slot"
            min={0}
            defaultValue={v?.stok_slot ?? produk?.stok_slot ?? 20}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {state.fieldErrors?.stok_slot && (
            <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {state.fieldErrors.stok_slot}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Persentase DP (%) *
          </label>
          <input
            type="number"
            name="persen_dp"
            min={1}
            max={100}
            defaultValue={v?.persen_dp ?? produk?.persen_dp ?? 30}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm tabular-nums text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {state.fieldErrors?.persen_dp && (
            <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
              {state.fieldErrors.persen_dp}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Satuan / Paket
          </label>
          <input
            type="text"
            name="satuan"
            value={satuan}
            onChange={(e) => setSatuan(e.target.value)}
            placeholder="1 Karung (25kg) / 1 Dus"
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Label / Badge (Opsional)
          </label>
          <select
            name="badge"
            defaultValue={v?.badge ?? produk?.badge ?? ''}
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Tanpa Label</option>
            <option value="Baru">Baru</option>
            <option value="Terlaris">Terlaris</option>
            <option value="Hemat Grosir">Hemat Grosir</option>
          </select>
        </div>

        {/* Upload Foto ke Supabase Storage (US-29) & URL Foto */}
        <div className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Unggah Foto ke Supabase Storage (JPG/PNG/WebP, maks. 3 MB)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? 'Mengunggah...' : 'Pilih File Gambar'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
          {uploadMsg && (
            <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {uploadMsg}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                URL Foto Utama
              </label>
              <input
                type="text"
                name="foto_url"
                value={fotoUrl}
                onChange={(e) => setFotoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {state.fieldErrors?.foto_url && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {state.fieldErrors.foto_url}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Galeri Banyak Foto (1 URL per baris — US-18)
              </label>
              <textarea
                name="galeri_foto"
                rows={2}
                value={galeriText}
                onChange={(e) => setGaleriText(e.target.value)}
                placeholder="https://.../foto1.jpg&#10;https://.../foto2.jpg"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Deskripsi + Generator AI (US-14) */}
        <div className="sm:col-span-2">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Deskripsi & Spesifikasi Item
            </label>
            <button
              type="button"
              onClick={handleGenerateAi}
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {aiLoading ? 'Membuat Deskripsi...' : 'Buat Deskripsi dengan AI'}
            </button>
          </div>
          {aiMessage && (
            <p className="mb-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {aiMessage}
            </p>
          )}
          <textarea
            name="deskripsi"
            rows={4}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Spesifikasi berat bersih, kemasan, syarat PO, dan catatan pengambilan..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>

        {/* Kelola Varian Kemasan / Tier Grosir (US-48) */}
        <div className="sm:col-span-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Varian Kemasan / Paket Grosir (Opsional)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Contoh: 1 Bal (10kg), 1 Dus (24 pcs), atau 1 Karung (25kg).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setVariants((prev) => [
                  ...prev,
                  { nama_varian: '', harga: '', harga_coret: '' },
                ])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah Varian
            </button>
          </div>

          {variants.length > 0 && (
            <div className="mt-3 space-y-2.5">
              {variants.map((vr, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-center"
                >
                  <input
                    type="text"
                    placeholder="Nama varian (mis: 1 Dus)"
                    value={vr.nama_varian}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...next[idx], nama_varian: e.target.value };
                      setVariants(next);
                    }}
                    className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <input
                    type="number"
                    placeholder="Harga (Rp)"
                    value={vr.harga}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...next[idx], harga: e.target.value };
                      setVariants(next);
                    }}
                    className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <input
                    type="number"
                    placeholder="Harga coret (opsional)"
                    value={vr.harga_coret}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx] = { ...next[idx], harga_coret: e.target.value };
                      setVariants(next);
                    }}
                    className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs tabular-nums text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Hapus varian"
                    className="sm:col-span-1 inline-flex items-center justify-center rounded-lg p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sm:col-span-2 flex items-center gap-2">
          <input
            id="aktif-checkbox"
            type="checkbox"
            name="aktif"
            defaultChecked={
              v?.aktif !== undefined ? v.aktif === 'true' : produk?.aktif ?? true
            }
            className="h-4 w-4 rounded border-slate-300 text-emerald-600"
          />
          <label
            htmlFor="aktif-checkbox"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Tampilkan item ini di katalog publik
          </label>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        <Link
          href="/admin"
          className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {pending
            ? 'Menyimpan...'
            : produk
              ? 'Simpan Perubahan Item'
              : 'Simpan Item Kulakan Baru'}
        </button>
      </div>
    </form>
  );
}
