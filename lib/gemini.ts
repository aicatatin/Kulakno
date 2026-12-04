import { GoogleGenAI, ThinkingLevel } from '@google/genai';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function generateDeskripsiProdukAI(params: {
  nama: string;
  kategori: string;
  satuan?: string;
  supplier?: string;
}): Promise<{ ok: boolean; text?: string; error?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      ok: false,
      error: 'GEMINI_API_KEY belum dikonfigurasi di server.',
    };
  }

  const prompt = [
    `Buat deskripsi produk kulakan grosir UMKM dalam Bahasa Indonesia yang ringkas, jelas, dan informatif (maksimal 2 paragraf + 3 poin spesifikasi kemasan/manfaat).`,
    `Nama Item: ${params.nama}`,
    `Kategori: ${params.kategori || 'Umum'}`,
    params.satuan ? `Satuan / Paket: ${params.satuan}` : '',
    params.supplier ? `Supplier: ${params.supplier}` : '',
    `Jangan mengarang sertifikasi atau harga spesifik yang tidak diberikan. Gunakan gaya bahasa praktis untuk pemilik usaha kuliner/ritel UMKM.`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Anda adalah asisten katalog B2B buying group Kulakno untuk UMKM Indonesia. Tulis deskripsi objektif, rapi, tanpa markdown berlebihan, dan tanpa mengklaim data yang tidak diberikan.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      15000
    );

    const text = (response.text ?? '').trim();
    if (!text) {
      return { ok: false, error: 'AI tidak mengembalikan teks deskripsi.' };
    }
    return { ok: true, text };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    if (message === 'GEMINI_TIMEOUT') {
      return {
        ok: false,
        error: 'Permintaan ke AI melebihi batas waktu. Silakan coba lagi.',
      };
    }
    return {
      ok: false,
      error: 'Gagal menghasilkan deskripsi AI saat ini. Silakan isi manual atau coba lagi.',
    };
  }
}

export async function tanyaProdukAI(params: {
  pertanyaan: string;
  produk: {
    nama: string;
    kategori: string;
    harga: number;
    satuan: string;
    supplier_nama: string;
    stok_slot: number;
    persen_dp: number;
    deskripsi: string;
    varian?: { nama_varian: string; harga: number }[];
  };
}): Promise<{ ok: boolean; answer?: string; error?: string }> {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      ok: false,
      error: 'Layanan asisten AI belum aktif karena GEMINI_API_KEY belum tersedia di server.',
    };
  }

  const varianText =
    params.produk.varian && params.produk.varian.length > 0
      ? params.produk.varian
          .map((v) => `${v.nama_varian}: Rp ${v.harga.toLocaleString('id-ID')}`)
          .join('; ')
      : 'Tidak ada varian tambahan';

  const konteksProduk = [
    `Nama Item: ${params.produk.nama}`,
    `Kategori: ${params.produk.kategori}`,
    `Harga Kulakan: Rp ${params.produk.harga.toLocaleString('id-ID')} per ${params.produk.satuan}`,
    `Supplier: ${params.produk.supplier_nama}`,
    `Sisa Slot PO: ${params.produk.stok_slot}`,
    `DP PO: ${params.produk.persen_dp}% (pelunasan sisa secara COD di luar aplikasi)`,
    `Pilihan Varian: ${varianText}`,
    `Deskripsi: ${params.produk.deskripsi || 'Belum ada deskripsi tambahan.'}`,
  ].join('\n');

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Data Produk Kulakno:\n${konteksProduk}\n\nPertanyaan UMKM:\n${params.pertanyaan}`,
        config: {
          systemInstruction:
            'Anda adalah asisten tanya jawab produk di katalog Kulakno. Jawab HANYA berdasarkan Data Produk Kulakno yang diberikan. Jika informasi tidak tercantum di data produk, katakan dengan jujur bahwa info tersebut belum tercantum dan sarankan menghubungi CS Kulakno via WhatsApp. Jawab singkat (maksimal 4 kalimat) dalam Bahasa Indonesia.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      }),
      15000
    );

    const answer = (response.text ?? '').trim();
    if (!answer) {
      return { ok: false, error: 'AI tidak memberikan jawaban. Silakan coba lagi.' };
    }
    return { ok: true, answer };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'UNKNOWN_ERROR';
    if (message === 'GEMINI_TIMEOUT') {
      return {
        ok: false,
        error: 'Asisten AI sedang lambat merespons (timeout). Silakan coba lagi sebentar.',
      };
    }
    return {
      ok: false,
      error: 'Asisten AI mengalami kendala saat memproses pertanyaan Anda.',
    };
  }
}
