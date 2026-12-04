import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { isValidUuid, sanitizeText } from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawProdukId = body?.produkId;
    const produkId = isValidUuid(rawProdukId) ? rawProdukId : null;
    const produkNama = sanitizeText(body?.produkNama, 160) || 'Umum / CS';
    const topik = sanitizeText(body?.topik, 80) || 'produk';

    const admin = createSupabaseAdminClient();
    if (admin) {
      // Hanya menyimpan produk/topik & waktu; tanpa data pribadi pengunjung (US-40)
      await admin.from('klik_wa').insert({
        produk_id: produkId,
        produk_nama: produkNama,
        topik,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
