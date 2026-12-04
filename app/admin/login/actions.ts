'use server';

import { redirect } from 'next/navigation';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sanitizeText } from '@/lib/validators';

export interface AdminLoginState {
  error?: string;
  email?: string;
}

export async function loginAdminAction(
  _prevState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const email = sanitizeText(formData.get('email'), 120).toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Email dan password wajib diisi.', email };
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return {
      error: 'Konfigurasi Supabase belum tersedia di server.',
      email,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return {
      error: 'Email atau password admin salah.',
      email,
    };
  }

  const { data: adminRow } = await admin
    .from('admin_users')
    .select('id, aktif')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!adminRow || !adminRow.aktif) {
    await supabase.auth.signOut();
    return {
      error: 'Akun ini tidak memiliki akses aktif sebagai Admin Kulakno.',
      email,
    };
  }

  redirect('/admin');
}

export async function logoutAdminAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}
