'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { catatLogAdmin, requireAdminAction } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  isValidUuid,
  parseCsvLine,
  sanitizeSafeUrl,
  sanitizeText,
  slugify,
  validasiNomorWa,
  validasiProdukInput,
  type ProductInputErrors,
} from '@/lib/validators';

// ============================================================================
// US-05: Ganti Password Admin
// ============================================================================
export interface SimpleActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

export async function gantiPasswordAdminAction(
  _prevState: SimpleActionState,
  formData: FormData
): Promise<SimpleActionState> {
  try {
    await requireAdminAction();
  } catch {
    return { error: 'Sesi admin tidak valid. Silakan login ulang.' };
  }

  const passwordBaru = String(formData.get('password_baru') ?? '');
  const konfirmasi = String(formData.get('konfirmasi_password') ?? '');

  if (passwordBaru.length < 8) {
    return { error: 'Password baru wajib minimal 8 karakter.' };
  }
  if (passwordBaru !== konfirmasi) {
    return { error: 'Password baru dan konfirmasi password tidak sama.' };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { error: 'Koneksi Supabase Auth tidak tersedia.' };
  }

  const { error } = await supabase.auth.updateUser({ password: passwordBaru });
  if (error) {
    return { error: `Gagal memperbarui password: ${error.message}` };
  }

  return { ok: true, message: 'Password admin berhasil diperbarui.' };
}

// ============================================================================
// US-08, US-09, US-34, US-48: Tambah & Ubah Produk + Varian
// ============================================================================
export interface ProdukFormState {
  error?: string;
  fieldErrors?: ProductInputErrors;
  values?: Record<string, string>;
}

export async function simpanProdukAction(
  _prevState: ProdukFormState,
  formData: FormData
): Promise<ProdukFormState> {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak. Anda harus login sebagai admin.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { error: 'Konfigurasi Supabase server belum lengkap.' };
  }

  const id = sanitizeText(formData.get('id'), 64);
  const isEdit = Boolean(id);
  if (isEdit && !isValidUuid(id)) {
    return { error: 'ID produk tidak valid.' };
  }

  const rawValues: Record<string, string> = {
    nama: String(formData.get('nama') ?? ''),
    kategori_id: String(formData.get('kategori_id') ?? ''),
    harga: String(formData.get('harga') ?? ''),
    harga_coret: String(formData.get('harga_coret') ?? ''),
    badge: String(formData.get('badge') ?? ''),
    deskripsi: String(formData.get('deskripsi') ?? ''),
    foto_url: String(formData.get('foto_url') ?? ''),
    galeri_foto: String(formData.get('galeri_foto') ?? ''),
    supplier_nama: String(formData.get('supplier_nama') ?? ''),
    stok_slot: String(formData.get('stok_slot') ?? '0'),
    kuota_maks: String(formData.get('kuota_maks') ?? '20'),
    persen_dp: String(formData.get('persen_dp') ?? '30'),
    satuan: String(formData.get('satuan') ?? 'Paket / Slot'),
    aktif: formData.get('aktif') === 'on' || formData.get('aktif') === 'true' ? 'true' : 'false',
    urutan: String(formData.get('urutan') ?? '0'),
    varian_json: String(formData.get('varian_json') ?? '[]'),
  };

  const { data: katRows } = await admin.from('kategori').select('id, nama');
  const katMap = new Map<string, string>();
  for (const k of katRows ?? []) {
    katMap.set(k.id, k.nama);
  }

  const validation = validasiProdukInput(
    {
      ...rawValues,
      aktif: rawValues.aktif === 'true',
    },
    katMap
  );

  if (!validation.ok || !validation.data) {
    return {
      error: 'Periksa kembali kolom yang masih belum sesuai.',
      fieldErrors: validation.errors,
      values: rawValues,
    };
  }

  const payload = validation.data;
  let savedId = id;

  if (isEdit) {
    const { error: updErr } = await admin
      .from('produk')
      .update({
        nama: payload.nama,
        kategori_id: payload.kategori_id,
        kategori: payload.kategori,
        harga: payload.harga,
        harga_coret: payload.harga_coret,
        badge: payload.badge,
        deskripsi: payload.deskripsi,
        foto_url: payload.foto_url,
        galeri_foto: payload.galeri_foto,
        supplier_nama: payload.supplier_nama,
        stok_slot: payload.stok_slot,
        kuota_maks: payload.kuota_maks,
        persen_dp: payload.persen_dp,
        satuan: payload.satuan,
        aktif: payload.aktif,
        urutan: payload.urutan,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (updErr) {
      return {
        error: `Gagal memperbarui produk: ${updErr.message}`,
        values: rawValues,
      };
    }

    await catatLogAdmin(session, 'UBAH_PRODUK', `Mengubah item kulakan: ${payload.nama}`);
  } else {
    const { data: inserted, error: insErr } = await admin
      .from('produk')
      .insert({
        nama: payload.nama,
        slug: `${slugify(payload.nama) || 'item'}-${Date.now().toString(36)}`,
        kategori_id: payload.kategori_id,
        kategori: payload.kategori,
        harga: payload.harga,
        harga_coret: payload.harga_coret,
        badge: payload.badge,
        deskripsi: payload.deskripsi,
        foto_url: payload.foto_url,
        galeri_foto: payload.galeri_foto,
        supplier_nama: payload.supplier_nama,
        stok_slot: payload.stok_slot,
        kuota_maks: payload.kuota_maks,
        persen_dp: payload.persen_dp,
        satuan: payload.satuan,
        aktif: payload.aktif,
        urutan: payload.urutan,
      })
      .select('id')
      .single();

    if (insErr || !inserted) {
      return {
        error: `Gagal menyimpan produk baru: ${insErr?.message || 'Error database'}`,
        values: rawValues,
      };
    }
    savedId = inserted.id;
    await catatLogAdmin(session, 'TAMBAH_PRODUK', `Menambah item kulakan: ${payload.nama}`);
  }

  // Sinkronkan Varian Produk (US-48)
  try {
    const parsedVariants = JSON.parse(rawValues.varian_json);
    if (Array.isArray(parsedVariants) && savedId) {
      await admin.from('varian_produk').delete().eq('produk_id', savedId);
      const validVariants = parsedVariants
        .map((v, idx) => {
          const namaV = sanitizeText(v?.nama_varian, 100);
          const hargaV = Number(v?.harga);
          const coretV = v?.harga_coret ? Number(v.harga_coret) : null;
          if (!namaV || !Number.isFinite(hargaV) || hargaV <= 0) return null;
          return {
            produk_id: savedId,
            nama_varian: namaV,
            harga: Math.round(hargaV),
            harga_coret:
              coretV && Number.isFinite(coretV) && coretV > 0
                ? Math.round(coretV)
                : null,
            stok_slot: payload.stok_slot,
            urutan: idx,
          };
        })
        .filter(Boolean);

      if (validVariants.length > 0) {
        await admin.from('varian_produk').insert(validVariants);
      }
    }
  } catch {
    // Ignore invalid JSON variant payload
  }

  revalidatePath('/');
  revalidatePath('/admin');
  if (savedId) revalidatePath(`/produk/${savedId}`);
  redirect('/admin');
}

// ============================================================================
// US-10: Hapus Produk
// ============================================================================
export async function hapusProdukAction(formData: FormData): Promise<SimpleActionState> {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak. Login admin diperlukan.' };
  }

  const id = sanitizeText(formData.get('id'), 64);
  if (!isValidUuid(id)) {
    return { error: 'ID produk tidak valid.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  const { data: item } = await admin
    .from('produk')
    .select('nama')
    .eq('id', id)
    .maybeSingle();

  const { error } = await admin.from('produk').delete().eq('id', id);
  if (error) {
    return {
      error:
        error.message?.includes('foreign key') || error.code === '23503'
          ? 'Item tidak bisa dihapus karena sudah memiliki riwayat pesanan PO. Gunakan tombol Nonaktifkan agar tersembunyi dari katalog.'
          : 'Gagal menghapus item kulakan.',
    };
  }

  await catatLogAdmin(
    session,
    'HAPUS_PRODUK',
    `Menghapus item kulakan: ${item?.nama || id}`
  );

  revalidatePath('/');
  revalidatePath('/admin');
  return { ok: true, message: 'Produk berhasil dihapus.' };
}

// ============================================================================
// US-32: Aktif / Nonaktifkan Produk
// ============================================================================
export async function toggleAktifProdukAction(formData: FormData) {
  const session = await requireAdminAction();
  const id = sanitizeText(formData.get('id'), 64);
  const nextAktif = formData.get('next_aktif') === 'true';
  if (!isValidUuid(id)) return;

  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const { data: item } = await admin
    .from('produk')
    .update({ aktif: nextAktif, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select('nama')
    .maybeSingle();

  await catatLogAdmin(
    session,
    nextAktif ? 'AKTIFKAN_PRODUK' : 'NONAKTIFKAN_PRODUK',
    `${nextAktif ? 'Mengaktifkan' : 'Menonaktifkan'} item: ${item?.nama || id}`
  );

  revalidatePath('/');
  revalidatePath(`/produk/${id}`);
  revalidatePath('/admin');
}

// ============================================================================
// US-47: Atur Urutan Produk (Naik / Turun)
// ============================================================================
export async function geserUrutanProdukAction(formData: FormData) {
  await requireAdminAction();
  const id = sanitizeText(formData.get('id'), 64);
  const arah = sanitizeText(formData.get('arah'), 10); // 'naik' | 'turun'
  if (!isValidUuid(id)) return;

  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const { data: items } = await admin
    .from('produk')
    .select('id, urutan, created_at')
    .order('urutan', { ascending: true })
    .order('created_at', { ascending: false });

  if (!items || items.length < 2) return;

  const idx = items.findIndex((item) => item.id === id);
  if (idx < 0) return;

  const targetIdx = arah === 'naik' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= items.length) return;

  // Normalize sequential urutan values then swap
  const reordered = [...items];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(targetIdx, 0, moved);

  await Promise.all(
    reordered.map((row, orderIndex) =>
      admin.from('produk').update({ urutan: orderIndex }).eq('id', row.id)
    )
  );

  revalidatePath('/');
  revalidatePath('/admin');
}

// ============================================================================
// US-31: Kelola Kategori Kulakan
// ============================================================================
export async function simpanKategoriAction(
  _prevState: SimpleActionState,
  formData: FormData
): Promise<SimpleActionState> {
  try {
    await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak. Login admin diperlukan.' };
  }

  const id = sanitizeText(formData.get('id'), 64);
  const nama = sanitizeText(formData.get('nama'), 80);
  const deskripsi = sanitizeText(formData.get('deskripsi'), 300);

  if (!nama || nama.length < 2) {
    return { error: 'Nama kategori minimal 2 karakter.' };
  }

  const slug = slugify(nama);
  if (!slug) {
    return { error: 'Nama kategori harus mengandung huruf atau angka.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  if (id) {
    if (!isValidUuid(id)) return { error: 'ID kategori tidak valid.' };
    const { error } = await admin
      .from('kategori')
      .update({ nama, slug, deskripsi })
      .eq('id', id);
    if (error) {
      return { error: 'Gagal mengubah kategori (slug mungkin sudah dipakai).' };
    }
    // Sinkronkan label kategori di tabel produk
    await admin.from('produk').update({ kategori: nama }).eq('kategori_id', id);
    revalidatePath('/');
    revalidatePath('/admin/kategori');
    return { ok: true, message: `Kategori "${nama}" berhasil diperbarui.` };
  }

  const { error } = await admin.from('kategori').insert({ nama, slug, deskripsi });
  if (error) {
    return { error: 'Gagal menambah kategori (nama/slug sudah ada).' };
  }

  revalidatePath('/');
  revalidatePath('/admin/kategori');
  return { ok: true, message: `Kategori "${nama}" berhasil ditambahkan.` };
}

export async function hapusKategoriAction(
  _prevState: SimpleActionState,
  formData: FormData
): Promise<SimpleActionState> {
  try {
    await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak.' };
  }

  const id = sanitizeText(formData.get('id'), 64);
  if (!isValidUuid(id)) return { error: 'ID kategori tidak valid.' };

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  const { count } = await admin
    .from('produk')
    .select('id', { count: 'exact', head: true })
    .eq('kategori_id', id);

  if ((count ?? 0) > 0) {
    return {
      error: `Kategori tidak dapat dihapus karena masih digunakan oleh ${count} item kulakan.`,
    };
  }

  const { error } = await admin.from('kategori').delete().eq('id', id);
  if (error) {
    return { error: 'Gagal menghapus kategori.' };
  }

  revalidatePath('/');
  revalidatePath('/admin/kategori');
  return { ok: true, message: 'Kategori berhasil dihapus.' };
}

// ============================================================================
// US-39: Moderasi Ulasan
// ============================================================================
export async function moderasiUlasanAction(formData: FormData) {
  await requireAdminAction();
  const id = sanitizeText(formData.get('id'), 64);
  const aksi = sanitizeText(formData.get('aksi'), 20);
  if (!isValidUuid(id)) return;

  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const { data: row } = await admin
    .from('ulasan')
    .select('produk_id')
    .eq('id', id)
    .maybeSingle();

  if (aksi === 'hapus') {
    await admin.from('ulasan').delete().eq('id', id);
  } else if (aksi === 'sembunyi') {
    await admin.from('ulasan').update({ tersembunyi: true }).eq('id', id);
  } else if (aksi === 'tampil') {
    await admin.from('ulasan').update({ tersembunyi: false }).eq('id', id);
  }

  revalidatePath('/admin/ulasan');
  if (row?.produk_id) revalidatePath(`/produk/${row.produk_id}`);
}

// ============================================================================
// US-42: CRUD Banner Gelombang PO / Promo
// ============================================================================
export async function simpanBannerAction(
  _prevState: SimpleActionState,
  formData: FormData
): Promise<SimpleActionState> {
  try {
    await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak.' };
  }

  const id = sanitizeText(formData.get('id'), 64);
  const judul = sanitizeText(formData.get('judul'), 140);
  const teks = sanitizeText(formData.get('teks'), 400);
  const gambarUrl = sanitizeSafeUrl(sanitizeText(formData.get('gambar_url'), 500));
  const tautan = sanitizeSafeUrl(sanitizeText(formData.get('tautan'), 300)) || '/';
  const aktif = formData.get('aktif') === 'on' || formData.get('aktif') === 'true';

  if (!judul || judul.length < 3) {
    return { error: 'Judul banner wajib diisi minimal 3 karakter.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  if (id && isValidUuid(id)) {
    const { error } = await admin
      .from('banner')
      .update({ judul, teks, gambar_url: gambarUrl, tautan, aktif })
      .eq('id', id);
    if (error) return { error: 'Gagal memperbarui banner.' };
  } else {
    const { error } = await admin
      .from('banner')
      .insert({ judul, teks, gambar_url: gambarUrl, tautan, aktif });
    if (error) return { error: 'Gagal menambah banner baru.' };
  }

  revalidatePath('/');
  revalidatePath('/admin/banner');
  return { ok: true, message: 'Banner berhasil disimpan.' };
}

export async function toggleBannerAction(formData: FormData) {
  await requireAdminAction();
  const id = sanitizeText(formData.get('id'), 64);
  const nextAktif = formData.get('next_aktif') === 'true';
  if (!isValidUuid(id)) return;
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  await admin.from('banner').update({ aktif: nextAktif }).eq('id', id);
  revalidatePath('/');
  revalidatePath('/admin/banner');
}

export async function hapusBannerAction(formData: FormData) {
  await requireAdminAction();
  const id = sanitizeText(formData.get('id'), 64);
  if (!isValidUuid(id)) return;
  const admin = createSupabaseAdminClient();
  if (!admin) return;
  await admin.from('banner').delete().eq('id', id);
  revalidatePath('/');
  revalidatePath('/admin/banner');
}

// ============================================================================
// US-43: Pengaturan Profil Kulakno
// ============================================================================
export async function simpanPengaturanAction(
  _prevState: SimpleActionState,
  formData: FormData
): Promise<SimpleActionState> {
  try {
    await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak.' };
  }

  const namaToko = sanitizeText(formData.get('nama_toko'), 80);
  const waRaw = sanitizeText(formData.get('nomor_wa'), 30);
  const jamBuka = sanitizeText(formData.get('jam_buka'), 120);
  const alamat = sanitizeText(formData.get('alamat'), 300);

  if (!namaToko || namaToko.length < 2) {
    return { error: 'Nama layanan/toko wajib diisi.' };
  }

  const waCheck = validasiNomorWa(waRaw);
  if (!waCheck.valid) {
    return { error: waCheck.error || 'Nomor WhatsApp tidak valid.' };
  }

  if (!jamBuka || !alamat) {
    return { error: 'Jam buka dan alamat titik ambil wajib diisi.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  const { error } = await admin.from('pengaturan').upsert({
    id: 1,
    nama_toko: namaToko,
    nomor_wa: waCheck.normalized,
    jam_buka: jamBuka,
    alamat,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { error: 'Gagal menyimpan pengaturan toko.' };
  }

  revalidatePath('/', 'layout');
  revalidatePath('/tentang');
  revalidatePath('/admin/pengaturan');
  return { ok: true, message: 'Pengaturan profil Kulakno berhasil disimpan.' };
}

// ============================================================================
// US-44: Kelola Akun Admin Kulakno
// ============================================================================
export async function tambahAdminAction(
  _prevState: SimpleActionState,
  formData: FormData
): Promise<SimpleActionState> {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak.' };
  }

  const nama = sanitizeText(formData.get('nama'), 100) || 'Admin Kulakno';
  const email = sanitizeText(formData.get('email'), 120).toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Format email tidak valid.' };
  }
  if (password.length < 8) {
    return { error: 'Password admin baru minimal 8 karakter.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  const { data: created, error: authErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { role: 'admin', nama },
  });

  if (authErr || !created.user) {
    return { error: `Gagal membuat akun admin di Supabase Auth: ${authErr?.message || ''}` };
  }

  const { error: dbErr } = await admin.from('admin_users').insert({
    id: created.user.id,
    email,
    nama,
    aktif: true,
  });

  if (dbErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: 'Gagal menyimpan data admin ke tabel admin_users.' };
  }

  await catatLogAdmin(session, 'TAMBAH_ADMIN', `Menambah akun admin: ${email}`);
  revalidatePath('/admin/akun');
  return { ok: true, message: `Admin baru (${email}) berhasil ditambahkan.` };
}

export async function kelolaStatusAdminAction(formData: FormData): Promise<SimpleActionState> {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak.' };
  }

  const targetId = sanitizeText(formData.get('id'), 64);
  const aksi = sanitizeText(formData.get('aksi'), 20); // 'nonaktif' | 'aktif' | 'hapus'

  if (!isValidUuid(targetId)) return { error: 'ID admin tidak valid.' };

  // US-44: Tidak boleh menonaktifkan/menghapus akun sendiri
  if (targetId === session.userId) {
    return { error: 'Anda tidak dapat menonaktifkan atau menghapus akun Anda sendiri.' };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  if (aksi === 'hapus') {
    await admin.from('admin_users').delete().eq('id', targetId);
    await admin.auth.admin.deleteUser(targetId).catch(() => {});
    await catatLogAdmin(session, 'HAPUS_ADMIN', `Menghapus akun admin ID ${targetId}`);
  } else if (aksi === 'nonaktif') {
    await admin.from('admin_users').update({ aktif: false }).eq('id', targetId);
    await catatLogAdmin(session, 'NONAKTIF_ADMIN', `Menonaktifkan admin ID ${targetId}`);
  } else if (aksi === 'aktif') {
    await admin.from('admin_users').update({ aktif: true }).eq('id', targetId);
    await catatLogAdmin(session, 'AKTIF_ADMIN', `Mengaktifkan admin ID ${targetId}`);
  }

  revalidatePath('/admin/akun');
  return { ok: true };
}

// ============================================================================
// US-46: Impor Item Kulakan dari CSV
// ============================================================================
export interface CsvImportState {
  error?: string;
  berhasil?: number;
  gagal?: number;
  detailGagal?: { baris: number; pesan: string }[];
}

export async function imporCsvProdukAction(
  _prevState: CsvImportState,
  formData: FormData
): Promise<CsvImportState> {
  let session;
  try {
    session = await requireAdminAction();
  } catch {
    return { error: 'Akses ditolak. Login admin diperlukan.' };
  }

  const file = formData.get('csv_file');
  if (!(file instanceof File) || file.size === 0) {
    return { error: 'Pilih berkas CSV terlebih dahulu.' };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { error: 'Ukuran file CSV maksimal 2 MB.' };
  }

  const text = await file.text();
  const lines = text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((l) => l.trim().length > 0);

  if (lines.length < 2) {
    return { error: 'CSV harus berisi baris header dan minimal 1 baris data.' };
  }

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().trim());
  const idxNama = headers.indexOf('nama');
  const idxHarga = headers.indexOf('harga');

  if (idxNama < 0 || idxHarga < 0) {
    return {
      error: 'Header CSV wajib memiliki minimal kolom "nama" dan "harga".',
    };
  }

  const admin = createSupabaseAdminClient();
  if (!admin) return { error: 'Database belum terkonfigurasi.' };

  const { data: katRows } = await admin.from('kategori').select('id, nama, slug');
  const katByNama = new Map<string, { id: string; nama: string }>();
  for (const k of katRows ?? []) {
    katByNama.set(k.nama.toLowerCase(), { id: k.id, nama: k.nama });
    katByNama.set(k.slug.toLowerCase(), { id: k.id, nama: k.nama });
  }

  const validRows: Record<string, unknown>[] = [];
  const detailGagal: { baris: number; pesan: string }[] = [];

  for (let i = 1; i < lines.length; i++) {
    const barisNo = i + 1;
    const cols = parseCsvLine(lines[i]);
    const getCol = (name: string) => {
      const idx = headers.indexOf(name);
      return idx >= 0 ? cols[idx] ?? '' : '';
    };

    const nama = sanitizeText(getCol('nama'), 160);
    const harga = Number(getCol('harga'));
    if (!nama || nama.length < 2) {
      detailGagal.push({ baris: barisNo, pesan: 'Kolom "nama" kosong atau terlalu pendek.' });
      continue;
    }
    if (!Number.isFinite(harga) || harga <= 0) {
      detailGagal.push({ baris: barisNo, pesan: 'Kolom "harga" wajib berupa angka positif.' });
      continue;
    }

    const katRaw = sanitizeText(getCol('kategori'), 80) || 'Umum';
    const katMatched =
      katByNama.get(katRaw.toLowerCase()) ||
      katByNama.get(slugify(katRaw));

    const hargaCoretRaw = getCol('harga_coret');
    const hargaCoret =
      hargaCoretRaw && Number(hargaCoretRaw) > 0 ? Math.round(Number(hargaCoretRaw)) : null;

    const stokSlotRaw = getCol('stok_slot');
    const stokSlot =
      stokSlotRaw !== '' && Number.isInteger(Number(stokSlotRaw)) && Number(stokSlotRaw) >= 0
        ? Number(stokSlotRaw)
        : 20;

    const persenDpRaw = getCol('persen_dp');
    const persenDp =
      persenDpRaw !== '' && Number(persenDpRaw) >= 1 && Number(persenDpRaw) <= 100
        ? Math.round(Number(persenDpRaw))
        : 30;

    const fotoUrl = sanitizeSafeUrl(getCol('foto_url'));

    validRows.push({
      nama,
      slug: `${slugify(nama) || 'item'}-${Date.now().toString(36)}-${i}`,
      kategori_id: katMatched?.id ?? null,
      kategori: katMatched?.nama ?? katRaw,
      harga: Math.round(harga),
      harga_coret: hargaCoret,
      stok_slot: stokSlot,
      kuota_maks: Math.max(stokSlot, 20),
      persen_dp: persenDp,
      supplier_nama:
        sanitizeText(getCol('supplier_nama'), 140) || 'Supplier Terverifikasi Kulakno',
      satuan: sanitizeText(getCol('satuan'), 60) || 'Paket / Slot',
      badge: sanitizeText(getCol('badge'), 40),
      deskripsi: sanitizeText(getCol('deskripsi'), 4000),
      foto_url: fotoUrl,
      galeri_foto: fotoUrl ? [fotoUrl] : [],
      aktif: true,
    });
  }

  let berhasil = 0;
  if (validRows.length > 0) {
    const { error: insErr } = await admin.from('produk').insert(validRows);
    if (insErr) {
      return {
        error: `Gagal menyimpan baris valid ke database: ${insErr.message}`,
      };
    }
    berhasil = validRows.length;
    await catatLogAdmin(
      session,
      'IMPOR_CSV',
      `Mengimpor ${berhasil} item kulakan via CSV (${detailGagal.length} baris gagal)`
    );
  }

  revalidatePath('/');
  revalidatePath('/admin');

  return {
    berhasil,
    gagal: detailGagal.length,
    detailGagal,
  };
}
