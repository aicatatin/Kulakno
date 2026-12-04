import { createSupabaseServerClient, isSupabaseConfigured } from './supabase/server';
import { createSupabaseAdminClient } from './supabase/admin';
import { TOKO_DEFAULT } from './toko';
import { isValidUuid } from './validators';
import type {
  AdminUser,
  Banner,
  Kategori,
  LogAktivitas,
  PengaturanToko,
  PesananPo,
  Produk,
  Ulasan,
} from './types';

export async function getPengaturanToko(): Promise<PengaturanToko> {
  if (!isSupabaseConfigured()) {
    return {
      namaToko: TOKO_DEFAULT.namaToko,
      nomorWa: TOKO_DEFAULT.nomorWa,
      jamBuka: TOKO_DEFAULT.jamBuka,
      alamat: TOKO_DEFAULT.alamat,
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return {
        namaToko: TOKO_DEFAULT.namaToko,
        nomorWa: TOKO_DEFAULT.nomorWa,
        jamBuka: TOKO_DEFAULT.jamBuka,
        alamat: TOKO_DEFAULT.alamat,
      };
    }

    const { data } = await supabase
      .from('pengaturan')
      .select('nama_toko, nomor_wa, jam_buka, alamat')
      .eq('id', 1)
      .maybeSingle();

    if (!data) {
      return {
        namaToko: TOKO_DEFAULT.namaToko,
        nomorWa: TOKO_DEFAULT.nomorWa,
        jamBuka: TOKO_DEFAULT.jamBuka,
        alamat: TOKO_DEFAULT.alamat,
      };
    }

    return {
      namaToko: data.nama_toko || TOKO_DEFAULT.namaToko,
      nomorWa: data.nomor_wa || TOKO_DEFAULT.nomorWa,
      jamBuka: data.jam_buka || TOKO_DEFAULT.jamBuka,
      alamat: data.alamat || TOKO_DEFAULT.alamat,
    };
  } catch {
    return {
      namaToko: TOKO_DEFAULT.namaToko,
      nomorWa: TOKO_DEFAULT.nomorWa,
      jamBuka: TOKO_DEFAULT.jamBuka,
      alamat: TOKO_DEFAULT.alamat,
    };
  }
}

export async function getKategoriList(): Promise<Kategori[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('kategori')
    .select('*')
    .order('urutan', { ascending: true })
    .order('nama', { ascending: true });

  return (data ?? []) as Kategori[];
}

export async function getKategoriBySlug(slug: string): Promise<Kategori | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase || !slug) return null;

  const normalizedSlug = slug.trim().toLowerCase();
  const { data } = await supabase
    .from('kategori')
    .select('*')
    .eq('slug', normalizedSlug)
    .maybeSingle();

  return (data as Kategori) ?? null;
}

export async function getBannerAktif(): Promise<Banner[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('banner')
    .select('*')
    .eq('aktif', true)
    .order('urutan', { ascending: true })
    .order('created_at', { ascending: false });

  return (data ?? []) as Banner[];
}

export interface KatalogQueryOptions {
  q?: string;
  kategoriSlug?: string;
  urut?: string;
  page?: number;
  pageSize?: number;
}

export async function getKatalogProduk(options: KatalogQueryOptions = {}): Promise<{
  items: Produk[];
  total: number;
  page: number;
  totalPages: number;
  configured: boolean;
}> {
  const configured = isSupabaseConfigured();
  const pageSize = Math.max(1, Math.min(24, options.pageSize ?? 9));
  const requestedPage = Math.max(1, options.page ?? 1);

  if (!configured) {
    return { items: [], total: 0, page: 1, totalPages: 1, configured: false };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: [], total: 0, page: 1, totalPages: 1, configured: false };
  }

  let kategoriFilterId: string | null = null;
  if (options.kategoriSlug && options.kategoriSlug !== 'semua') {
    const kat = await getKategoriBySlug(options.kategoriSlug);
    if (!kat) {
      return { items: [], total: 0, page: 1, totalPages: 1, configured: true };
    }
    kategoriFilterId = kat.id;
  }

  let query = supabase
    .from('produk')
    .select('*, varian_produk(*)', { count: 'exact' })
    .eq('aktif', true);

  if (kategoriFilterId) {
    query = query.eq('kategori_id', kategoriFilterId);
  }

  if (options.q && options.q.trim()) {
    const safeQ = options.q.trim().replace(/[%_]/g, '');
    if (safeQ) {
      query = query.or(`nama.ilike.%${safeQ}%,kategori.ilike.%${safeQ}%,supplier_nama.ilike.%${safeQ}%`);
    }
  }

  if (options.urut === 'termurah') {
    query = query.order('harga', { ascending: true });
  } else if (options.urut === 'termahal') {
    query = query.order('harga', { ascending: false });
  } else if (options.urut === 'terbaru') {
    query = query.order('created_at', { ascending: false });
  } else {
    // Default follows admin custom order (`urutan`) then newest (US-47)
    query = query.order('urutan', { ascending: true }).order('created_at', { ascending: false });
  }

  const from = (requestedPage - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count } = await query.range(from, to);

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(requestedPage, totalPages);

  if (requestedPage > totalPages && total > 0) {
    // Re-fetch clamped page if requested page exceeded totalPages (US-16)
    const clampedFrom = (safePage - 1) * pageSize;
    const clampedTo = clampedFrom + pageSize - 1;
    let retryQuery = supabase
      .from('produk')
      .select('*, varian_produk(*)')
      .eq('aktif', true);
    if (kategoriFilterId) retryQuery = retryQuery.eq('kategori_id', kategoriFilterId);
    if (options.q && options.q.trim()) {
      const safeQ = options.q.trim().replace(/[%_]/g, '');
      if (safeQ) retryQuery = retryQuery.or(`nama.ilike.%${safeQ}%,kategori.ilike.%${safeQ}%,supplier_nama.ilike.%${safeQ}%`);
    }
    if (options.urut === 'termurah') retryQuery = retryQuery.order('harga', { ascending: true });
    else if (options.urut === 'termahal') retryQuery = retryQuery.order('harga', { ascending: false });
    else if (options.urut === 'terbaru') retryQuery = retryQuery.order('created_at', { ascending: false });
    else retryQuery = retryQuery.order('urutan', { ascending: true }).order('created_at', { ascending: false });

    const { data: retryData } = await retryQuery.range(clampedFrom, clampedTo);
    return {
      items: (retryData ?? []) as Produk[],
      total,
      page: safePage,
      totalPages,
      configured: true,
    };
  }

  return {
    items: (data ?? []) as Produk[],
    total,
    page: safePage,
    totalPages,
    configured: true,
  };
}

export async function getProdukByIdPublic(id: string): Promise<Produk | null> {
  if (!isValidUuid(id)) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('produk')
    .select('*, varian_produk(*), kategori_rel:kategori(id, nama, slug)')
    .eq('id', id)
    .eq('aktif', true)
    .maybeSingle();

  if (!data) return null;
  const produk = data as Produk;
  if (Array.isArray(produk.varian_produk)) {
    produk.varian_produk.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));
  }
  return produk;
}

export async function getProdukByIdsPublic(ids: string[]): Promise<Produk[]> {
  const validIds = ids.filter((id) => isValidUuid(id)).slice(0, 12);
  if (validIds.length === 0) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('produk')
    .select('*, varian_produk(*)')
    .in('id', validIds)
    .eq('aktif', true);

  return (data ?? []) as Produk[];
}

export async function getProdukTerkait(
  produkId: string,
  kategoriId: string | null,
  kategoriNama: string
): Promise<Produk[]> {
  if (!isValidUuid(produkId)) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from('produk')
    .select('*')
    .eq('aktif', true)
    .neq('id', produkId)
    .order('urutan', { ascending: true })
    .limit(4);

  if (kategoriId) {
    query = query.eq('kategori_id', kategoriId);
  } else if (kategoriNama) {
    query = query.eq('kategori', kategoriNama);
  }

  const { data } = await query;
  return (data ?? []) as Produk[];
}

export async function getUlasanProduk(produkId: string): Promise<{
  ulasan: Ulasan[];
  rataRating: number;
}> {
  if (!isValidUuid(produkId)) return { ulasan: [], rataRating: 0 };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ulasan: [], rataRating: 0 };

  const { data } = await supabase
    .from('ulasan')
    .select('*')
    .eq('produk_id', produkId)
    .eq('tersembunyi', false)
    .order('created_at', { ascending: false });

  const list = (data ?? []) as Ulasan[];
  const rataRating =
    list.length > 0
      ? Number((list.reduce((acc, item) => acc + item.rating, 0) / list.length).toFixed(1))
      : 0;

  return { ulasan: list, rataRating };
}

export async function getSemuaProdukSitemap(): Promise<
  { id: string; updated_at: string | null }[]
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('produk')
    .select('id, updated_at')
    .eq('aktif', true)
    .order('created_at', { ascending: false });
  return (data ?? []) as { id: string; updated_at: string | null }[];
}

// ============================================================================
// ADMIN DATA QUERIES (Hanya dipanggil setelah verifikasi sesi admin di server)
// ============================================================================

export async function getAdminProdukList(options: {
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  const admin = createSupabaseAdminClient();
  if (!admin) return { items: [] as Produk[], total: 0, page: 1, totalPages: 1 };

  const pageSize = options.pageSize ?? 10;
  const page = Math.max(1, options.page ?? 1);

  let query = admin
    .from('produk')
    .select('*, varian_produk(*)', { count: 'exact' })
    .order('urutan', { ascending: true })
    .order('created_at', { ascending: false });

  if (options.q && options.q.trim()) {
    const safeQ = options.q.trim().replace(/[%_]/g, '');
    if (safeQ) {
      query = query.or(`nama.ilike.%${safeQ}%,kategori.ilike.%${safeQ}%,supplier_nama.ilike.%${safeQ}%`);
    }
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count } = await query.range(from, to);
  const total = count ?? 0;

  return {
    items: (data ?? []) as Produk[],
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getAdminProdukById(id: string): Promise<Produk | null> {
  if (!isValidUuid(id)) return null;
  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from('produk')
    .select('*, varian_produk(*)')
    .eq('id', id)
    .maybeSingle();

  if (!data) return null;
  const produk = data as Produk;
  if (Array.isArray(produk.varian_produk)) {
    produk.varian_produk.sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0));
  }
  return produk;
}

export async function getAdminDashboardStats() {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return {
      totalProduk: 0,
      produkAktif: 0,
      totalSlotTersedia: 0,
      totalPesananSukses: 0,
      perKategori: [] as { kategori: string; jumlah: number }[],
      topKlikWa: [] as { produkNama: string; jumlahKlik: number }[],
    };
  }

  const [{ data: produkList }, { count: pesananSuksesCount }, { data: klikRows }] =
    await Promise.all([
      admin.from('produk').select('id, nama, kategori, aktif, stok_slot'),
      admin
        .from('pesanan_po')
        .select('id', { count: 'exact', head: true })
        .eq('status_dp', 'DP_SUKSES'),
      admin.from('klik_wa').select('produk_id, produk_nama'),
    ]);

  const items = produkList ?? [];
  const totalProduk = items.length;
  const produkAktif = items.filter((i) => i.aktif).length;
  const totalSlotTersedia = items.reduce(
    (sum, i) => sum + (i.aktif ? Number(i.stok_slot || 0) : 0),
    0
  );

  const katMap = new Map<string, number>();
  for (const item of items) {
    const key = item.kategori || 'Umum';
    katMap.set(key, (katMap.get(key) ?? 0) + 1);
  }
  const perKategori = Array.from(katMap.entries())
    .map(([kategori, jumlah]) => ({ kategori, jumlah }))
    .sort((a, b) => b.jumlah - a.jumlah);

  const klikMap = new Map<string, number>();
  for (const row of klikRows ?? []) {
    if (!row.produk_id) continue;
    const label = row.produk_nama || 'Item Kulakan';
    klikMap.set(label, (klikMap.get(label) ?? 0) + 1);
  }
  const topKlikWa = Array.from(klikMap.entries())
    .map(([produkNama, jumlahKlik]) => ({ produkNama, jumlahKlik }))
    .sort((a, b) => b.jumlahKlik - a.jumlahKlik)
    .slice(0, 5);

  return {
    totalProduk,
    produkAktif,
    totalSlotTersedia,
    totalPesananSukses: pesananSuksesCount ?? 0,
    perKategori,
    topKlikWa,
  };
}

export async function getAdminPesananPoList(): Promise<PesananPo[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from('pesanan_po')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);

  return (data ?? []) as PesananPo[];
}

export async function getAdminUlasanList(): Promise<Ulasan[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from('ulasan')
    .select('*, produk(id, nama)')
    .order('created_at', { ascending: false })
    .limit(200);

  return (data ?? []) as Ulasan[];
}

export async function getAdminBannerList(): Promise<Banner[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from('banner')
    .select('*')
    .order('urutan', { ascending: true })
    .order('created_at', { ascending: false });

  return (data ?? []) as Banner[];
}

export async function getAdminUsersList(): Promise<AdminUser[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: false });

  return (data ?? []) as AdminUser[];
}

export async function getAdminLogList(): Promise<LogAktivitas[]> {
  const admin = createSupabaseAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from('log_aktivitas')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  return (data ?? []) as LogAktivitas[];
}
