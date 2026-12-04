import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from './supabase/server';
import { createSupabaseAdminClient } from './supabase/admin';
import type { AdminUser, UmkmProfile } from './types';

export interface AdminSession {
  userId: string;
  email: string;
  admin: AdminUser;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  const db = adminClient ?? supabase;

  const { data: adminRow } = await db
    .from('admin_users')
    .select('id, email, nama, aktif, created_at')
    .eq('id', user.id)
    .eq('aktif', true)
    .maybeSingle();

  if (!adminRow) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    admin: adminRow as AdminUser,
  };
}

export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}

export async function requireAdminAction(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error('UNAUTHORIZED_ADMIN');
  }
  return session;
}

export async function getUmkmSession(): Promise<UmkmProfile | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const adminClient = createSupabaseAdminClient();
  const db = adminClient ?? supabase;

  const { data: profile } = await db
    .from('umkm_profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile) return null;
  return profile as UmkmProfile;
}

export async function catatLogAdmin(
  session: AdminSession,
  aksi: string,
  detail: string
): Promise<void> {
  try {
    const adminClient = createSupabaseAdminClient();
    if (!adminClient) return;
    await adminClient.from('log_aktivitas').insert({
      admin_id: session.userId,
      admin_email: session.email,
      aksi: aksi.slice(0, 80),
      detail: detail.slice(0, 500),
    });
  } catch {
    // Non-blocking audit logging
  }
}
