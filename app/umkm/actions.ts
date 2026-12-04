'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkRateLimit } from '@/lib/rate-limit';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sanitizeSafeUrl, sanitizeText, validasiNomorWa } from '@/lib/validators';

export interface UmkmAuthState {
  error?: string;
  fields?: Record<string, string>;
}

function getSafeNext(rawNext: unknown): string {
  const s = sanitizeText(rawNext, 200);
  if (s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/admin')) {
    return s;
  }
  return '/umkm/pesanan';
}

export async function daftarUmkmAction(
  _prevState: UmkmAuthState,
  formData: FormData
): Promise<UmkmAuthState> {
  const headerStore = await headers();
  const ip =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
  const rl = checkRateLimit(`umkm_daftar:${ip}`, 5, 120_000);
  if (!rl.allowed) {
    return {
      error: `Terlalu banyak percobaan pendaftaran. Silakan coba lagi dalam ${rl.retryAfterSec} detik.`,
    };
  }

  const namaUmkm = sanitizeText(formData.get('nama_umkm'), 120);
  const namaPemilik = sanitizeText(formData.get('nama_pemilik'), 100);
  const kontakRaw = sanitizeText(formData.get('kontak'), 30);
  const email = sanitizeText(formData.get('email'), 120).toLowerCase();
  const alamat = sanitizeText(formData.get('alamat'), 300);
  const password = String(formData.get('password') ?? '');
  const konfirmasi = String(formData.get('konfirmasi_password') ?? '');
  const nextUrl = getSafeNext(formData.get('next'));

  const fields = {
    nama_umkm: namaUmkm,
    nama_pemilik: namaPemilik,
    kontak: kontakRaw,
    email,
    alamat,
  };

  if (!namaUmkm || namaUmkm.length < 2) {
    return { error: 'Nama UMKM / usaha wajib diisi minimal 2 karakter.', fields };
  }
  if (!namaPemilik || namaPemilik.length < 2) {
    return { error: 'Nama pemilik / penanggung jawab wajib diisi.', fields };
  }
  const waCheck = validasiNomorWa(kontakRaw);
  if (!waCheck.valid) {
    return { error: waCheck.error || 'Nomor kontak/WhatsApp tidak valid.', fields };
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Format email tidak valid.', fields };
  }
  if (password.length < 8) {
    return { error: 'Password minimal 8 karakter.', fields };
  }
  if (password !== konfirmasi) {
    return { error: 'Konfirmasi password tidak cocok.', fields };
  }

  const admin = createSupabaseAdminClient();
  const supabase = await createSupabaseServerClient();
  if (!admin || !supabase) {
    return { error: 'Layanan autentikasi Supabase belum dikonfigurasi.', fields };
  }

  // Buat user terverifikasi di Supabase Auth (server-only)
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      role: 'umkm',
      nama_umkm: namaUmkm,
      nama_pemilik: namaPemilik,
    },
  });

  if (createErr || !created.user) {
    return {
      error:
        createErr?.message?.includes('already')
          ? 'Email sudah terdaftar. Silakan masuk menggunakan akun UMKM Anda.'
          : 'Gagal mendaftarkan akun UMKM. Periksa data atau coba email lain.',
      fields,
    };
  }

  const { error: profileErr } = await admin.from('umkm_profiles').insert({
    id: created.user.id,
    nama_umkm: namaUmkm,
    nama_pemilik: namaPemilik,
    kontak: waCheck.normalized,
    email,
    alamat,
  });

  if (profileErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: 'Gagal menyimpan profil UMKM ke database.', fields };
  }

  // Login langsung setelah registrasi berhasil
  await supabase.auth.signInWithPassword({ email, password });

  redirect(sanitizeSafeUrl(nextUrl) || '/umkm/pesanan');
}

export async function loginUmkmAction(
  _prevState: UmkmAuthState,
  formData: FormData
): Promise<UmkmAuthState> {
  const email = sanitizeText(formData.get('email'), 120).toLowerCase();
  const password = String(formData.get('password') ?? '');
  const nextUrl = getSafeNext(formData.get('next'));

  if (!email || !password) {
    return {
      error: 'Email dan password wajib diisi.',
      fields: { email },
    };
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return {
      error: 'Layanan autentikasi Supabase belum dikonfigurasi.',
      fields: { email },
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      error: 'Email atau password UMKM tidak sesuai.',
      fields: { email },
    };
  }

  const { data: umkmProfile } = await admin
    .from('umkm_profiles')
    .select('id')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!umkmProfile) {
    await supabase.auth.signOut();
    return {
      error: 'Akun ini belum terdaftar sebagai profil UMKM pembeli. Silakan daftar akun UMKM terlebih dahulu.',
      fields: { email },
    };
  }

  redirect(sanitizeSafeUrl(nextUrl) || '/umkm/pesanan');
}

export async function logoutUmkmAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect('/umkm/login');
}
