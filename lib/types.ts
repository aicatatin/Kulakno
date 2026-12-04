export interface Kategori {
  id: string;
  nama: string;
  slug: string;
  deskripsi: string;
  urutan: number;
  created_at: string;
}

export interface VarianProduk {
  id: string;
  produk_id: string;
  nama_varian: string;
  harga: number;
  harga_coret: number | null;
  stok_slot: number;
  urutan: number;
  created_at?: string;
}

export interface Produk {
  id: string;
  nama: string;
  slug: string | null;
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
  created_at: string;
  updated_at?: string;
  varian_produk?: VarianProduk[];
  kategori_rel?: { id: string; nama: string; slug: string } | null;
}

export interface Ulasan {
  id: string;
  produk_id: string;
  nama_pengulas: string;
  nama_umkm: string;
  rating: number;
  komentar: string;
  tersembunyi: boolean;
  created_at: string;
  produk?: { id: string; nama: string } | null;
}

export interface Banner {
  id: string;
  judul: string;
  teks: string;
  gambar_url: string;
  tautan: string;
  aktif: boolean;
  urutan: number;
  created_at: string;
}

export interface PengaturanToko {
  namaToko: string;
  nomorWa: string;
  jamBuka: string;
  alamat: string;
}

export interface AdminUser {
  id: string;
  email: string;
  nama: string;
  aktif: boolean;
  created_at: string;
}

export interface LogAktivitas {
  id: string;
  admin_id: string | null;
  admin_email: string;
  aksi: string;
  detail: string;
  created_at: string;
}

export interface UmkmProfile {
  id: string;
  kode_umkm: string;
  nama_umkm: string;
  nama_pemilik: string;
  kontak: string;
  email: string;
  alamat: string;
  created_at: string;
}

export interface PesananPo {
  id: string;
  kode_invoice: string;
  umkm_id: string;
  kode_umkm: string;
  nama_umkm: string;
  produk_id: string;
  pesan_apa: string;
  varian_id: string | null;
  varian_nama: string;
  jumlah: number;
  supplier_siapa: string;
  harga_satuan: number;
  total_harga: number;
  nominal_dp: number;
  sisa_cod: number;
  metode_pembayaran: string;
  status_dp: 'MENUNGGU_DP' | 'DP_SUKSES' | 'DIBATALKAN' | 'GAGAL';
  keterangan_cod: string;
  paid_at: string | null;
  created_at: string;
}
