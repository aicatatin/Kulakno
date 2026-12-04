import { NextRequest, NextResponse } from 'next/server';
import { getProdukByIdsPublic } from '@/lib/data';

export async function GET(req: NextRequest) {
  const rawIds = req.nextUrl.searchParams.get('ids') || '';
  const ids = rawIds
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (ids.length === 0) {
    return NextResponse.json({ items: [] });
  }

  const items = await getProdukByIdsPublic(ids);
  // Pertahankan urutan sesuai parameter ids (penting untuk Terakhir dilihat US-36)
  const map = new Map(items.map((item) => [item.id, item]));
  const ordered = ids.map((id) => map.get(id)).filter(Boolean);

  return NextResponse.json({ items: ordered });
}
