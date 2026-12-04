-- ============================================================================
-- KULAKNO — Skema Database Supabase (PostgreSQL + RLS + Atomic RPC + Storage)
-- Jalankan seluruh skrip ini di Supabase SQL Editor sebelum deploy ke Vercel.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Sequence untuk ID UMKM (contoh: UMKM-0001)
create sequence if not exists umkm_kode_seq start 1;

-- 1. Tabel Kategori Kulakan (US-31, US-49)
create table if not exists public.kategori (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  slug text not null unique,
  deskripsi text default '',
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

-- 2. Tabel Produk Kulakan (US-01, US-08, US-18, US-19, US-20, US-32, US-47)
create table if not exists public.produk (
  id uuid primary key default gen_random_uuid(),
  nama text not null,
  slug text unique,
  kategori_id uuid references public.kategori(id) on delete restrict,
  kategori text not null default 'Umum',
  harga bigint not null check (harga > 0),
  harga_coret bigint check (harga_coret is null or harga_coret > 0),
  badge text default '',
  deskripsi text not null default '',
  foto_url text not null default '',
  galeri_foto text[] not null default '{}',
  supplier_nama text not null default 'Supplier Terverifikasi Kulakno',
  stok_slot integer not null default 0 check (stok_slot >= 0),
  kuota_maks integer not null default 20 check (kuota_maks >= 0),
  persen_dp integer not null default 30 check (persen_dp >= 1 and persen_dp <= 100),
  satuan text not null default 'Paket / Slot',
  aktif boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_produk_aktif_urutan on public.produk (aktif, urutan asc, created_at desc);
create index if not exists idx_produk_kategori_id on public.produk (kategori_id);

-- 3. Tabel Varian Kemasan / Tier Grosir (US-12, US-48)
create table if not exists public.varian_produk (
  id uuid primary key default gen_random_uuid(),
  produk_id uuid not null references public.produk(id) on delete cascade,
  nama_varian text not null,
  harga bigint not null check (harga > 0),
  harga_coret bigint check (harga_coret is null or harga_coret > 0),
  stok_slot integer not null default 0 check (stok_slot >= 0),
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_varian_produk_id on public.varian_produk (produk_id, urutan asc);

-- 4. Tabel Ulasan & Rating Produk (US-38, US-39)
create table if not exists public.ulasan (
  id uuid primary key default gen_random_uuid(),
  produk_id uuid not null references public.produk(id) on delete cascade,
  nama_pengulas text not null,
  nama_umkm text default '',
  rating integer not null check (rating >= 1 and rating <= 5),
  komentar text not null,
  tersembunyi boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_ulasan_produk_id on public.ulasan (produk_id, tersembunyi, created_at desc);

-- 5. Tabel Pencatatan Klik Chat CS WhatsApp (US-40, US-41) — tanpa data pribadi
create table if not exists public.klik_wa (
  id uuid primary key default gen_random_uuid(),
  produk_id uuid references public.produk(id) on delete set null,
  produk_nama text not null default 'Umum / CS',
  topik text not null default 'produk',
  created_at timestamptz not null default now()
);

create index if not exists idx_klik_wa_produk_id on public.klik_wa (produk_id, created_at desc);

-- 6. Tabel Banner Gelombang PO / Promo (US-42)
create table if not exists public.banner (
  id uuid primary key default gen_random_uuid(),
  judul text not null,
  teks text not null default '',
  gambar_url text default '',
  tautan text default '/',
  aktif boolean not null default true,
  urutan integer not null default 0,
  created_at timestamptz not null default now()
);

-- 7. Tabel Pengaturan Profil Kulakno (US-43)
create table if not exists public.pengaturan (
  id integer primary key default 1 check (id = 1),
  nama_toko text not null default 'Kulakno',
  nomor_wa text not null default '6281234567890',
  jam_buka text not null default 'Senin - Sabtu, 08.00 - 17.00 WIB',
  alamat text not null default 'Gudang Kolektif Kulakno, Jl. Pasar Induk UMKM No. 18, Surabaya',
  updated_at timestamptz not null default now()
);

-- 8. Tabel Daftar Akun Admin (US-04, US-06, US-44)
create table if not exists public.admin_users (
  id uuid primary key,
  email text not null unique,
  nama text not null default 'Admin Kulakno',
  aktif boolean not null default true,
  created_at timestamptz not null default now()
);

-- 9. Tabel Log Aktivitas Admin (US-45)
create table if not exists public.log_aktivitas (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid,
  admin_email text not null,
  aksi text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_log_aktivitas_created on public.log_aktivitas (created_at desc);

-- 10. Tabel Profil Akun UMKM Pembeli (US-51)
create table if not exists public.umkm_profiles (
  id uuid primary key,
  kode_umkm text not null unique default ('UMKM-' || lpad(nextval('umkm_kode_seq')::text, 4, '0')),
  nama_umkm text not null,
  nama_pemilik text not null,
  kontak text not null,
  email text not null,
  alamat text default '',
  created_at timestamptz not null default now()
);

-- 11. Tabel Pesanan PO & Simulasi Pembayaran DP (US-35, US-52, US-53, US-54, K-10, K-11)
create table if not exists public.pesanan_po (
  id uuid primary key default gen_random_uuid(),
  kode_invoice text not null unique,
  umkm_id uuid not null references public.umkm_profiles(id) on delete restrict,
  kode_umkm text not null,
  nama_umkm text not null,
  produk_id uuid not null references public.produk(id) on delete restrict,
  pesan_apa text not null,
  varian_id uuid references public.varian_produk(id) on delete set null,
  varian_nama text default '',
  jumlah integer not null check (jumlah > 0),
  supplier_siapa text not null,
  harga_satuan bigint not null check (harga_satuan > 0),
  total_harga bigint not null check (total_harga > 0),
  nominal_dp bigint not null check (nominal_dp > 0),
  sisa_cod bigint not null check (sisa_cod >= 0),
  metode_pembayaran text default 'VA_BCA_SIMULASI',
  status_dp text not null default 'MENUNGGU_DP' check (status_dp in ('MENUNGGU_DP', 'DP_SUKSES', 'DIBATALKAN', 'GAGAL')),
  keterangan_cod text not null default 'Pelunasan sisa tagihan diselesaikan secara COD saat serah-terima barang di luar aplikasi.',
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_pesanan_po_umkm on public.pesanan_po (umkm_id, created_at desc);
create index if not exists idx_pesanan_po_status on public.pesanan_po (status_dp, created_at desc);

-- ============================================================================
-- FUNGSI ATOMIK PENGURANGAN SLOT PO SAAT SIMULASI DP SUKSES (K-10)
-- ============================================================================
create or replace function public.proses_pembayaran_dp_sukses(
  p_pesanan_id uuid,
  p_umkm_id uuid,
  p_metode text
)
returns public.pesanan_po
language plpgsql
security definer
as $$
declare
  v_pesanan public.pesanan_po;
  v_produk public.produk;
begin
  select * into v_pesanan
  from public.pesanan_po
  where id = p_pesanan_id and umkm_id = p_umkm_id
  for update;

  if not found then
    raise exception 'PESANAN_TIDAK_DITEMUKAN';
  end if;

  if v_pesanan.status_dp = 'DP_SUKSES' then
    return v_pesanan;
  end if;

  if v_pesanan.status_dp <> 'MENUNGGU_DP' then
    raise exception 'STATUS_PESANAN_TIDAK_VALID';
  end if;

  select * into v_produk
  from public.produk
  where id = v_pesanan.produk_id
  for update;

  if not found or not v_produk.aktif then
    raise exception 'PRODUK_TIDAK_TERSEDIA';
  end if;

  if v_produk.stok_slot < v_pesanan.jumlah then
    raise exception 'SLOT_TIDAK_CUKUP';
  end if;

  update public.produk
  set stok_slot = stok_slot - v_pesanan.jumlah,
      updated_at = now()
  where id = v_produk.id;

  update public.pesanan_po
  set status_dp = 'DP_SUKSES',
      metode_pembayaran = coalesce(nullif(trim(p_metode), ''), 'VA_BCA_SIMULASI'),
      paid_at = now()
  where id = v_pesanan.id
  returning * into v_pesanan;

  return v_pesanan;
end;
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — K-04
-- ============================================================================
alter table public.kategori enable row level security;
alter table public.produk enable row level security;
alter table public.varian_produk enable row level security;
alter table public.ulasan enable row level security;
alter table public.klik_wa enable row level security;
alter table public.banner enable row level security;
alter table public.pengaturan enable row level security;
alter table public.admin_users enable row level security;
alter table public.log_aktivitas enable row level security;
alter table public.umkm_profiles enable row level security;
alter table public.pesanan_po enable row level security;

-- Kebijakan Baca Publik (SELECT saja untuk data publik yang diizinkan)
drop policy if exists "Publik baca kategori" on public.kategori;
create policy "Publik baca kategori" on public.kategori
  for select using (true);

drop policy if exists "Publik baca produk aktif" on public.produk;
create policy "Publik baca produk aktif" on public.produk
  for select using (aktif = true);

drop policy if exists "Publik baca varian produk aktif" on public.varian_produk;
create policy "Publik baca varian produk aktif" on public.varian_produk
  for select using (
    exists (
      select 1 from public.produk p
      where p.id = varian_produk.produk_id and p.aktif = true
    )
  );

drop policy if exists "Publik baca ulasan tampil" on public.ulasan;
create policy "Publik baca ulasan tampil" on public.ulasan
  for select using (tersembunyi = false);

drop policy if exists "Publik baca banner aktif" on public.banner;
create policy "Publik baca banner aktif" on public.banner
  for select using (aktif = true);

drop policy if exists "Publik baca pengaturan" on public.pengaturan;
create policy "Publik baca pengaturan" on public.pengaturan
  for select using (id = 1);

-- Kebijakan UMKM baca profil & pesanan miliknya sendiri (K-11)
drop policy if exists "UMKM baca profil sendiri" on public.umkm_profiles;
create policy "UMKM baca profil sendiri" on public.umkm_profiles
  for select using (auth.uid() = id);

drop policy if exists "UMKM baca pesanan sendiri" on public.pesanan_po;
create policy "UMKM baca pesanan sendiri" on public.pesanan_po
  for select using (auth.uid() = umkm_id);

-- Catatan: Semua mutasi data (INSERT/UPDATE/DELETE) & akses admin
-- diproses lewat Server Actions / Route Handlers terverifikasi menggunakan
-- service_role di server (K-01, K-03, K-04). Tidak ada mutasi anonim langsung.

-- ============================================================================
-- STORAGE BUCKET FOTO PRODUK (US-29, K-07)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('produk-foto', 'produk-foto', true)
on conflict (id) do nothing;

drop policy if exists "Publik baca foto produk" on storage.objects;
create policy "Publik baca foto produk" on storage.objects
  for select using (bucket_id = 'produk-foto');

-- ============================================================================
-- DATA AWAL KONFIGURASI & KATEGORI DEFAULT (Bukan data produk contoh)
-- ============================================================================
insert into public.pengaturan (id, nama_toko, nomor_wa, jam_buka, alamat)
values (
  1,
  'Kulakno',
  '6281234567890',
  'Senin - Sabtu, 08.00 - 17.00 WIB',
  'Gudang Kolektif Kulakno, Jl. Pasar Induk UMKM No. 18, Surabaya'
)
on conflict (id) do nothing;

insert into public.kategori (nama, slug, deskripsi, urutan)
values
  ('Bahan Kering', 'bahan-kering', 'Tepung, gula, beras, biji-bijian, dan bahan baku kering skala grosir UMKM.', 1),
  ('Minyak & Cairan', 'minyak-cairan', 'Minyak goreng, susu UHT, sirup, dan bahan cair kemasan jerigen/karton.', 2),
  ('Bumbu & Saus', 'bumbu-saus', 'Kecap, saus, penyedap, dan rempah olahan pasokan dapur usaha kuliner.', 3),
  ('Kemasan Cup & Box', 'kemasan-cup-box', 'Gelas cup, paper bowl, kotak makanan, plastik OPP, dan kemasan take-away.', 4),
  ('Minuman & Kopi', 'minuman-kopi', 'Biji kopi sangrai, bubuk minuman, teh, dan bahan baku kedai minuman.', 5)
on conflict (slug) do nothing;

-- ============================================================================
-- PANDUAN AKTIVASI ADMIN PERTAMA:
-- 1. Buat user di Supabase Dashboard -> Authentication -> Users (email & password).
-- 2. Salin UUID user tersebut, lalu jalankan:
--    insert into public.admin_users (id, email, nama, aktif)
--    values ('UUID-USER-ANDA', 'email-admin@contoh.com', 'Koordinator Kulakno', true);
-- ============================================================================
