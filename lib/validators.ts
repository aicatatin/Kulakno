const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_REGEX.test(value.trim());
}

export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\u0000/g, '').trim().slice(0, maxLen);
}

export function sanitizeSafeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function validasiNomorWa(raw: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) {
    return { valid: false, normalized: '', error: 'Nomor WhatsApp wajib diisi.' };
  }
  let normalized = digits;
  if (normalized.startsWith('0')) {
    normalized = '62' + normalized.slice(1);
  } else if (normalized.startsWith('8')) {
    normalized = '62' + normalized;
  }
  if (normalized.length < 10 || normalized.length > 16) {
    return {
      valid: false,
      normalized,
      error: 'Nomor WhatsApp harus terdiri dari 10 hingga 16 digit.',
    };
  }
  return { valid: true, normalized };
}

export interface ProductInputErrors {
  nama?: string;
  harga?: string;
  harga_coret?: string;
  stok_slot?: string;
  persen_dp?: string;
  supplier_nama?: string;
  kategori_id?: string;
  foto_url?: string;
}

export interface ValidatedProductInput {
  nama: string;
  kategori_id: string | null;
  kategori: string;
  harga: number;
  harga_coret: number | null;
  badge: string;
  deskripsi: string;
  foto_url: string;
  galeri_foto: string[];
  supplier_nama: string;
  stok_slot: number;
  kuota_maks: number;
  persen_dp: number;
  satuan: string;
  aktif: boolean;
  urutan: number;
}

export function validasiProdukInput(
  raw: Record<string, unknown>,
  kategoriNamaMap: Map<string, string>
): { ok: boolean; errors: ProductInputErrors; data?: ValidatedProductInput } {
  const errors: ProductInputErrors = {};

  const nama = sanitizeText(raw.nama, 160);
  if (!nama || nama.length < 2) {
    errors.nama = 'Nama produk kulakan wajib diisi minimal 2 karakter.';
  }

  const hargaNum = Number(raw.harga);
  if (!Number.isFinite(hargaNum) || hargaNum <= 0) {
    errors.harga = 'Harga kulakan wajib berupa angka positif lebih dari 0.';
  }

  let hargaCoretNum: number | null = null;
  if (raw.harga_coret !== undefined && raw.harga_coret !== null && String(raw.harga_coret).trim() !== '') {
    const parsedCoret = Number(raw.harga_coret);
    if (!Number.isFinite(parsedCoret) || parsedCoret <= 0) {
      errors.harga_coret = 'Harga pembanding (coret) harus berupa angka positif.';
    } else {
      hargaCoretNum = Math.round(parsedCoret);
    }
  }

  const stokSlotNum =
    raw.stok_slot === undefined || raw.stok_slot === '' ? 0 : Number(raw.stok_slot);
  if (!Number.isInteger(stokSlotNum) || stokSlotNum < 0) {
    errors.stok_slot = 'Sisa slot PO harus berupa bilangan bulat 0 atau lebih.';
  }

  const kuotaMaksRaw =
    raw.kuota_maks === undefined || raw.kuota_maks === '' ? Math.max(stokSlotNum, 20) : Number(raw.kuota_maks);
  const kuotaMaksNum =
    Number.isInteger(kuotaMaksRaw) && kuotaMaksRaw >= 0 ? kuotaMaksRaw : Math.max(stokSlotNum, 20);

  const persenDpRaw =
    raw.persen_dp === undefined || raw.persen_dp === '' ? 30 : Number(raw.persen_dp);
  if (!Number.isInteger(persenDpRaw) || persenDpRaw < 1 || persenDpRaw > 100) {
    errors.persen_dp = 'Persentase DP harus antara 1% hingga 100%.';
  }

  const supplierNama = sanitizeText(raw.supplier_nama, 140) || 'Supplier Terverifikasi Kulakno';

  const kategoriIdRaw = sanitizeText(raw.kategori_id, 64);
  let kategoriId: string | null = null;
  let kategoriNama = sanitizeText(raw.kategori, 80) || 'Umum';
  if (kategoriIdRaw && isValidUuid(kategoriIdRaw)) {
    kategoriId = kategoriIdRaw;
    kategoriNama = kategoriNamaMap.get(kategoriIdRaw) || kategoriNama;
  }

  const rawFotoUrl = sanitizeText(raw.foto_url, 600);
  const fotoUrl = rawFotoUrl ? sanitizeSafeUrl(rawFotoUrl) : '';
  if (rawFotoUrl && !fotoUrl) {
    errors.foto_url = 'URL foto tidak valid (gunakan link http/https atau path /).';
  }

  const galeriRaw = Array.isArray(raw.galeri_foto)
    ? raw.galeri_foto
    : typeof raw.galeri_foto === 'string'
      ? raw.galeri_foto.split(/[\n,]+/)
      : [];

  const galeriFoto = galeriRaw
    .map((u) => sanitizeSafeUrl(String(u)))
    .filter((u): u is string => Boolean(u));

  const badge = sanitizeText(raw.badge, 40);
  const deskripsi = sanitizeText(raw.deskripsi, 4000);
  const satuan = sanitizeText(raw.satuan, 60) || 'Paket / Slot';
  const aktif = raw.aktif === false || raw.aktif === 'false' ? false : true;
  const urutanRaw = Number(raw.urutan);
  const urutan = Number.isInteger(urutanRaw) ? urutanRaw : 0;

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      nama,
      kategori_id: kategoriId,
      kategori: kategoriNama,
      harga: Math.round(hargaNum),
      harga_coret: hargaCoretNum,
      badge,
      deskripsi,
      foto_url: fotoUrl || galeriFoto[0] || '',
      galeri_foto: galeriFoto.length > 0 ? galeriFoto : fotoUrl ? [fotoUrl] : [],
      supplier_nama: supplierNama,
      stok_slot: stokSlotNum,
      kuota_maks: kuotaMaksNum,
      persen_dp: persenDpRaw,
      satuan,
      aktif,
      urutan,
    },
  };
}

export function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  // Neutralize spreadsheet formula injection (=, +, -, @) while escaping quotes/commas
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"' && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}
