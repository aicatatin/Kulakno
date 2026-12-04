import React from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getUmkmSession } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isValidUuid } from '@/lib/validators';
import { DpSimulatorClient } from '@/components/DpSimulatorClient';
import type { PesananPo } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function BayarDpPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const umkm = await getUmkmSession();
  if (!umkm) {
    redirect(`/umkm/login?next=${encodeURIComponent(`/pesanan/${id}/bayar`)}`);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    notFound();
  }

  const { data: pesanan } = await admin
    .from('pesanan_po')
    .select('*')
    .eq('id', id)
    .eq('umkm_id', umkm.id)
    .maybeSingle();

  if (!pesanan) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/umkm/pesanan"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Daftar Pesanan UMKM
      </Link>

      <div className="mt-4">
        <DpSimulatorClient pesanan={pesanan as PesananPo} />
      </div>
    </div>
  );
}
