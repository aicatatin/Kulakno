import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const ALLOWED_MIME_MAP: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized. Login admin diperlukan untuk mengunggah foto.' },
      { status: 401 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: 'Supabase Storage belum dikonfigurasi di server.' },
      { status: 500 }
    );
  }

  const formData = await req.formData().catch(() => null);
  const file = formData?.get('file');

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: 'Berkas foto tidak ditemukan atau kosong.' },
      { status: 400 }
    );
  }

  const ext = ALLOWED_MIME_MAP[file.type.toLowerCase()];
  if (!ext) {
    return NextResponse.json(
      { error: 'Format file tidak didukung. Gunakan gambar JPG, PNG, atau WebP.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: 'Ukuran gambar maksimal 3 MB.' },
      { status: 400 }
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const fileName = `produk/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadErr } = await admin.storage
    .from('produk-foto')
    .upload(fileName, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadErr) {
    return NextResponse.json(
      { error: `Gagal mengunggah ke Supabase Storage: ${uploadErr.message}` },
      { status: 500 }
    );
  }

  const { data: publicUrlData } = admin.storage
    .from('produk-foto')
    .getPublicUrl(fileName);

  return NextResponse.json({ url: publicUrlData.publicUrl });
}
