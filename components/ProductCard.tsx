'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart, Package, Scale, ShoppingBag } from 'lucide-react';
import { formatRupiah } from '@/lib/toko';
import { slugify } from '@/lib/validators';
import { useKulakno } from './KulaknoContext';
import { WhatsAppCsButton } from './WhatsAppCsButton';
import type { Produk } from '@/lib/types';

export function ProductCard({
  produk,
  nomorWa,
}: {
  produk: Produk;
  nomorWa: string;
}) {
  const { addToCart, isFavorit, toggleFavorit, compareIds, toggleCompare } =
    useKulakno();
  const [imgError, setImgError] = useState(false);

  const foto = produk.foto_url || produk.galeri_foto?.[0] || '';
  const showImage = Boolean(foto) && !imgError;
  const habis = produk.stok_slot <= 0;
  const adaCoret =
    typeof produk.harga_coret === 'number' && produk.harga_coret > produk.harga;
  const katSlug = produk.kategori_rel?.slug || slugify(produk.kategori || 'umum');
  const fav = isFavorit(produk.id);
  const compared = compareIds.includes(produk.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900">
      <Link
        href={`/produk/${produk.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800"
      >
        {showImage ? (
          <img
            src={foto}
            alt={produk.nama}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 px-4 text-center text-slate-400 dark:bg-slate-800/80 dark:text-slate-500">
            <Package className="h-10 w-10" />
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 line-clamp-1">
              {produk.nama}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <Link
              href={`/kategori/${katSlug}`}
              className="font-medium text-slate-600 hover:text-emerald-600 hover:underline dark:text-slate-300 dark:hover:text-emerald-400"
            >
              {produk.kategori || 'Umum'}
            </Link>
            {produk.badge && !habis && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  {produk.badge}
                </span>
              </>
            )}
            {habis && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-red-600 dark:text-red-400">
                  Habis / Slot Penuh
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => toggleFavorit(produk.id)}
              aria-label={fav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              title={fav ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              className={`rounded-md p-1.5 transition-colors ${
                fav
                  ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(produk.id)}
              aria-label={compared ? 'Batalkan bandingkan' : 'Bandingkan item'}
              title={compared ? 'Dipilih untuk dibandingkan' : 'Bandingkan 2 item'}
              className={`rounded-md p-1.5 transition-colors ${
                compared
                  ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Scale className="h-4 w-4" />
            </button>
          </div>
        </div>

        <Link href={`/produk/${produk.id}`} className="mt-2 block">
          <h3 className="text-base font-semibold leading-snug text-slate-900 line-clamp-2 hover:text-emerald-700 dark:text-slate-50 dark:hover:text-emerald-400">
            {produk.nama}
          </h3>
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-base font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {formatRupiah(produk.harga)}
          </span>
          {adaCoret && (
            <span className="text-xs tabular-nums text-slate-400 line-through dark:text-slate-500">
              {formatRupiah(produk.harga_coret)}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          {produk.supplier_nama} <span aria-hidden="true">·</span>{' '}
          <span className="tabular-nums">
            {habis ? '0 slot tersisa' : `Sisa ${produk.stok_slot} slot`}
          </span>
        </p>

        <div className="mt-auto flex items-center gap-2 pt-4">
          {!habis ? (
            <>
              <Link
                href={`/produk/${produk.id}`}
                className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-center text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
              >
                Detail & Pesan Slot
              </Link>
              <button
                type="button"
                onClick={() =>
                  addToCart({
                    produkId: produk.id,
                    nama: produk.nama,
                    varianId: null,
                    varianNama: '',
                    harga: produk.harga,
                    fotoUrl: foto,
                    supplierNama: produk.supplier_nama,
                    stokSlot: produk.stok_slot,
                    jumlah: 1,
                  })
                }
                aria-label={`Tambah ${produk.nama} ke keranjang`}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ShoppingBag className="h-4 w-4" />
              </button>
            </>
          ) : (
            <WhatsAppCsButton
              nomorWa={nomorWa}
              produkId={produk.id}
              produkNama={produk.nama}
              mode="modal"
              defaultTopik="tanya_status"
              label="Tanya Status / Request via WA"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            />
          )}
        </div>
      </div>
    </article>
  );
}
