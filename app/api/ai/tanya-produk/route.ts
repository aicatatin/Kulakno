import { NextRequest, NextResponse } from 'next/server';
import { getProdukByIdPublic } from '@/lib/data';
import { tanyaProdukAI } from '@/lib/gemini';
import { checkRateLimit } from '@/lib/rate-limit';
import { isValidUuid, sanitizeText } from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anon';
    const rl = checkRateLimit(`ai_tanya:${ip}`, 8, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error: `Terlalu banyak pertanyaan dalam waktu singkat. Coba lagi dalam ${rl.retryAfterSec} detik.`,
        },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const produkId = body?.produkId;
    const pertanyaan = sanitizeText(body?.pertanyaan, 300);

    if (!isValidUuid(produkId)) {
      return NextResponse.json(
        { error: 'ID produk tidak valid.' },
        { status: 400 }
      );
    }

    if (!pertanyaan || pertanyaan.length < 3) {
      return NextResponse.json(
        { error: 'Pertanyaan minimal 3 karakter dan maksimal 300 karakter.' },
        { status: 400 }
      );
    }

    const produk = await getProdukByIdPublic(produkId);
    if (!produk) {
      return NextResponse.json(
        { error: 'Produk tidak ditemukan atau sedang nonaktif.' },
        { status: 404 }
      );
    }

    const aiRes = await tanyaProdukAI({
      pertanyaan,
      produk: {
        nama: produk.nama,
        kategori: produk.kategori,
        harga: produk.harga,
        satuan: produk.satuan,
        supplier_nama: produk.supplier_nama,
        stok_slot: produk.stok_slot,
        persen_dp: produk.persen_dp,
        deskripsi: produk.deskripsi,
        varian: (produk.varian_produk ?? []).map((v) => ({
          nama_varian: v.nama_varian,
          harga: v.harga,
        })),
      },
    });

    if (!aiRes.ok) {
      return NextResponse.json(
        { error: aiRes.error || 'Gagal mendapatkan jawaban AI.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ answer: aiRes.answer });
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses pertanyaan Anda.' },
      { status: 500 }
    );
  }
}
