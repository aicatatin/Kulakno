import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { generateDeskripsiProdukAI } from '@/lib/gemini';
import { sanitizeText } from '@/lib/validators';

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized. Silakan login sebagai admin.' },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const nama = sanitizeText(body?.nama, 160);
  const kategori = sanitizeText(body?.kategori, 80) || 'Umum';
  const satuan = sanitizeText(body?.satuan, 60);
  const supplier = sanitizeText(body?.supplier, 120);

  if (!nama || nama.length < 2) {
    return NextResponse.json(
      { error: 'Isi nama item kulakan terlebih dahulu sebelum membuat deskripsi AI.' },
      { status: 400 }
    );
  }

  const result = await generateDeskripsiProdukAI({
    nama,
    kategori,
    satuan,
    supplier,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error || 'Gagal membuat deskripsi AI.' },
      { status: 502 }
    );
  }

  return NextResponse.json({ text: result.text });
}
