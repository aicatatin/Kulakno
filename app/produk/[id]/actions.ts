'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUmkmSession } from '@/lib/auth';
import { getProdukByIdPublic } from '@/lib/data';
import { checkRateLimit } from '@/lib/rate-limit';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isValidUuid, sanitizeText } from '@/lib/validators';

export interface ReviewActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

export async function kirimUlasanAction(
  _prevState: ReviewActionState,
  formData: FormData
): Promise<ReviewActionState> {
  const honeypot = sanitizeText(formData.get('website'), 100);
  if (honeypot) {
    return { error: 'Permintaan ditolak oleh sistem anti-spam.' };
  }

  const headerStore = await headers();
  const ip =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
  const rl = checkRateLimit(`ulasan:${ip}`, 5, 120_000);
  if (!rl.allowed) {
    return {
      error: `Batas pengiriman ulasan tercapai. Silakan tunggu ${rl.retryAfterSec} detik.`,
    };
  }

  const produkId = sanitizeText(formData.get('produk_id'), 64);
  if (!isValidUuid(produkId)) {
    return { error: 'ID produk tidak valid.' };
  }

  const namaPengulas = sanitizeText(formData.get('nama_pengulas'), 80);
  const namaUmkm = sanitizeText(formData.get('nama_umkm'), 100);
  const rating = Number(formData.get('rating'));
  const komentar = sanitizeText(formData.get('komentar'), 600);

  if (!namaPengulas || namaPengulas.length < 2) {
    return { error: 'Nama pengulas wajib diisi minimal 2 karakter.' };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: 'Rating wajib dipilih antara 1 sampai 5 bintang.' };
  }
  if (!komentar || komentar.length < 5) {
    return { error: 'Komentar ulasan wajib diisi minimal 5 karakter (maksimal 600 karakter).' };
  }

  const produk = await getProdukByIdPublic(produkId);
  if (!produk) {
    return { error: 'Produk tidak ditemukan atau sudah tidak aktif.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { error: 'Database belum terkonfigurasi.' };
  }

  const { error } = await admin.from('ulasan').insert({
    produk_id: produkId,
    nama_pengulas: namaPengulas,
    nama_umkm: namaUmkm,
    rating,
    komentar,
    tersembunyi: false,
  });

  if (error) {
    return { error: 'Gagal menyimpan ulasan. Silakan coba lagi.' };
  }

  revalidatePath(`/produk/${produkId}`);
  return { ok: true, message: 'Terima kasih! Ulasan Anda berhasil disimpan.' };
}

export interface OrderPoState {
  error?: string;
}

export async function buatPesananPoAction(
  _prevState: OrderPoState,
  formData: FormData
): Promise<OrderPoState> {
  const produkId = sanitizeText(formData.get('produk_id'), 64);
  const varianIdRaw = sanitizeText(formData.get('varian_id'), 64);
  const jumlah = Number(formData.get('jumlah'));

  if (!isValidUuid(produkId)) {
    return { error: 'ID produk tidak valid.' };
  }

  // US-51: Periksa login akun UMKM; jika belum login arahkan ke login UMKM
  const umkm = await getUmkmSession();
  if (!umkm) {
    redirect(`/umkm/login?next=${encodeURIComponent(`/produk/${produkId}`)}`);
  }

  if (!Number.isInteger(jumlah) || jumlah <= 0) {
    return { error: 'Jumlah slot PO harus berupa angka positif.' };
  }

  const produk = await getProdukByIdPublic(produkId);
  if (!produk) {
    return { error: 'Produk tidak ditemukan atau sedang nonaktif.' };
  }

  if (produk.stok_slot <= 0 || jumlah > produk.stok_slot) {
    return {
      error: `Maaf, sisa slot saat ini hanya ${produk.stok_slot}. Silakan sesuaikan jumlah pesanan.`,
    };
  }

  let hargaSatuan = produk.harga;
  let varianId: string | null = null;
  let varianNama = '';

  if (varianIdRaw && isValidUuid(varianIdRaw)) {
    const matchedVarian = (produk.varian_produk ?? []).find(
      (v) => v.id === varianIdRaw
    );
    if (matchedVarian) {
      varianId = matchedVarian.id;
      varianNama = matchedVarian.nama_varian;
      hargaSatuan = matchedVarian.harga;
    }
  }

  const totalHarga = hargaSatuan * jumlah;
  const persenDp = Math.max(1, Math.min(100, produk.persen_dp || 30));
  const nominalDp = Math.max(1, Math.round((totalHarga * persenDp) / 100));
  const sisaCod = Math.max(0, totalHarga - nominalDp);

  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  const kodeInvoice = `INV-KLK-${dateStamp}-${randSuffix}`;

  const pesanApa = varianNama ? `${produk.nama} (${varianNama})` : produk.nama;

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { error: 'Konfigurasi database server belum lengkap.' };
  }

  const { data: createdOrder, error } = await admin
    .from('pesanan_po')
    .insert({
      kode_invoice: kodeInvoice,
      umkm_id: umkm.id,
      kode_umkm: umkm.kode_umkm,
      nama_umkm: umkm.nama_umkm,
      produk_id: produk.id,
      pesan_apa: pesanApa,
      varian_id: varianId,
      varian_nama: varianNama,
      jumlah,
      supplier_siapa: produk.supplier_nama,
      harga_satuan: hargaSatuan,
      total_harga: totalHarga,
      nominal_dp: nominalDp,
      sisa_cod: sisaCod,
      status_dp: 'MENUNGGU_DP',
      keterangan_cod:
        'Pelunasan sisa tagihan diselesaikan secara COD saat serah-terima barang di luar aplikasi.',
    })
    .select('id')
    .single();

  if (error || !createdOrder) {
    return { error: 'Gagal membuat draf pesanan PO. Silakan coba lagi.' };
  }

  redirect(`/pesanan/${createdOrder.id}/bayar`);
}
