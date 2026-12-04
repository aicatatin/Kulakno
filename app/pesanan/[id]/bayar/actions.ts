'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getUmkmSession } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isValidUuid, sanitizeText } from '@/lib/validators';

export interface BayarDpState {
  error?: string;
}

export async function selesaikanSimulasiDpAction(
  _prevState: BayarDpState,
  formData: FormData
): Promise<BayarDpState> {
  const pesananId = sanitizeText(formData.get('pesanan_id'), 64);
  const metode = sanitizeText(formData.get('metode'), 60) || 'VA_BCA_SIMULASI';
  const keputusan = sanitizeText(formData.get('keputusan'), 20);

  if (!isValidUuid(pesananId)) {
    return { error: 'ID pesanan tidak valid.' };
  }

  const umkm = await getUmkmSession();
  if (!umkm) {
    redirect(`/umkm/login?next=${encodeURIComponent(`/pesanan/${pesananId}/bayar`)}`);
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { error: 'Konfigurasi database server belum tersedia.' };
  }

  const { data: existing } = await admin
    .from('pesanan_po')
    .select('id, umkm_id, produk_id, status_dp')
    .eq('id', pesananId)
    .eq('umkm_id', umkm.id)
    .maybeSingle();

  if (!existing) {
    return { error: 'Pesanan PO tidak ditemukan atau bukan milik akun UMKM Anda.' };
  }

  if (keputusan === 'gagal' || keputusan === 'batal') {
    if (existing.status_dp === 'DP_SUKSES') {
      redirect(`/pesanan/${pesananId}/bill`);
    }
    const nextStatus = keputusan === 'batal' ? 'DIBATALKAN' : 'GAGAL';
    await admin
      .from('pesanan_po')
      .update({
        status_dp: nextStatus,
        metode_pembayaran: metode,
      })
      .eq('id', pesananId)
      .eq('umkm_id', umkm.id);

    revalidatePath('/umkm/pesanan');
    revalidatePath(`/pesanan/${pesananId}/bayar`);
    return {
      error:
        keputusan === 'batal'
          ? 'Simulasi pembayaran DP dibatalkan. Slot katalog tidak dikurangi.'
          : 'Simulasi pembayaran DP gagal diproses. Silakan coba lagi atau buat pesanan baru.',
    };
  }

  // Eksekusi atomik di PostgreSQL: cek kuota slot + kurangi slot + ubah status DP_SUKSES (K-10)
  const { error: rpcErr } = await admin.rpc('proses_pembayaran_dp_sukses', {
    p_pesanan_id: pesananId,
    p_umkm_id: umkm.id,
    p_metode: metode,
  });

  if (rpcErr) {
    const msg = rpcErr.message || '';
    if (msg.includes('SLOT_TIDAK_CUKUP')) {
      await admin
        .from('pesanan_po')
        .update({ status_dp: 'GAGAL' })
        .eq('id', pesananId)
        .eq('umkm_id', umkm.id);
      return {
        error:
          'Maaf, sisa slot PO untuk item ini baru saja habis/tidak mencukupi jumlah pesanan Anda.',
      };
    }
    if (msg.includes('PRODUK_TIDAK_TERSEDIA')) {
      return { error: 'Item kulakan sudah dinonaktifkan atau tidak tersedia.' };
    }
    return {
      error: 'Gagal menyelesaikan simulasi pembayaran DP. Silakan coba lagi.',
    };
  }

  revalidatePath('/');
  revalidatePath(`/produk/${existing.produk_id}`);
  revalidatePath('/umkm/pesanan');
  revalidatePath('/admin');
  revalidatePath('/admin/pesanan');

  redirect(`/pesanan/${pesananId}/bill`);
}
