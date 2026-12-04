# Rancangan Teknis — Kulakno

## Alur data

```
Browser pengunjung / UMKM / admin
        |
        v
Next.js di Vercel (server)          <- semua akses Supabase terjadi di sini
  - Server Component: membaca katalog, detail item, dan rekap
  - Server Action / Route Handler: login, pesan slot PO, simulasi DP, kelola katalog, ekspor CSV
  - proxy.js: menjaga halaman /admin & alur terproteksi
        |
        v
Supabase
  - Tabel produk, umkm_akun, pesanan_po (RLS aktif)
  - Auth (akun admin & akun UMKM)
```

Browser tidak pernah berhubungan langsung dengan Supabase. Alamat proyek dan kunci rahasia Supabase hanya ada di server.

## Dua jenis koneksi Supabase

| Koneksi | Kunci | Dipakai untuk |
| --- | --- | --- |
| Koneksi server untuk pengunjung | `SUPABASE_SECRET_KEY` | Membaca katalog dan detail item *buying group* (pengunjung tidak login, dan RLS menolak akses publik) |
| Koneksi sesi pengguna / admin | `SUPABASE_PUBLISHABLE_KEY` + cookie login (`@supabase/ssr`) | Login/daftar UMKM, pesan slot PO & simulasi DP, serta login, keluar, ganti password, kelola katalog, dan ekspor CSV admin |

Kunci rahasia melewati semua aturan RLS, jadi hanya dipakai untuk membaca data publik di server. Aksi yang mengubah data memakai koneksi sesi yang terverifikasi di server sehingga aturan akses dan integritas data tetap terjaga.

## Struktur folder

```
app/
  page.jsx                          katalog buying group (US-01)
  produk/[id]/page.jsx              detail item & pemesanan slot PO (US-02, US-52)
  umkm/
    login/page.jsx                  login & daftar akun UMKM (US-51)
    bill/[id]/page.jsx              surat / bill DP & info COD (US-53)
  admin/
    login/page.jsx                  login admin (US-04)
    page.jsx                        dashboard, daftar item & rekap PO (US-07, US-30, US-54, bonus)
    password/page.jsx               ganti password admin (US-05)
    produk/baru/page.jsx            tambah item kulakan (US-08, bonus)
    produk/[id]/ubah/page.jsx       ubah item kulakan (US-09, bonus)
    ekspor-po/route.js              ekspor data pemesan PO ke CSV (US-35)
components/                         komponen tampilan (lihat DESIGN.md)
lib/
  toko.js                           identitas Kulakno, template CS WhatsApp, dan fallback kontak
  data-contoh.js                    data contoh sebelum terhubung database
  format.js                         format rupiah dan helper CSV/DP
docs/                               dokumen proyek
```

File yang akan dibuat saat mengerjakan user story:

```
lib/supabase/            koneksi Supabase untuk server dan sesi
app/admin/actions.js     Server Action untuk login, ganti password, kelola item, dan rekap PO
app/umkm/actions.js      Server Action untuk daftar/login UMKM, pesan slot PO, dan simulasi DP
proxy.js                 proteksi halaman /admin dan validasi akses server (US-06)
```

## Pesan WhatsApp (US-03 & US-55)

Format link: `https://wa.me/<nomor>?text=<pesan>`

- `<nomor>` diambil dari `lib/toko.js` (atau pengaturan yang tersimpan di server dengan fallback `lib/toko.js`), format internasional tanpa tanda `+` (contoh `6281234567890`).
- `<pesan>` berisi template terstruktur dengan **Nama**, **UMKM**, dan **Kebutuhan** (dengan inspirasi topik seperti request barang, tanya status PO/slot, atau kendala DP/bantuan lain), ditambah detail item/harga bila dipesan dari katalog, di-encode dengan `encodeURIComponent`.

## Akun admin & akun UMKM

- Akun admin dibuat dari skrip di panduan workshop (bukan pendaftaran publik terbuka) dan password bawaannya wajib diganti lewat US-05. Pendaftaran admin bebas dimatikan di pengaturan Supabase Auth.
- Akun UMKM dapat mendaftar dan login untuk memverifikasi pemesan slot PO guna mengurangi PO palsu (US-51), sementara pembayaran sisa tagihan dilakukan melalui COD di luar aplikasi (US-53 & US-54).

## Update: Alur Login & Daftar Akun UMKM

- Pengunjung yang belum memiliki akun UMKM dapat mendaftar melalui `app/umkm/login/page.jsx` (mengisi identitas usaha/pemilik, kontak/email, dan password) lalu memprosesnya lewat Server Action di `app/umkm/actions.js` menggunakan `SUPABASE_PUBLISHABLE_KEY` dan cookie sesi (`@supabase/ssr`).
- UMKM yang sudah terdaftar cukup login menggunakan kredensial akunnya untuk membuka sesi terverifikasi sebelum memesan slot PO atau melihat surat/bill DP miliknya.
- Jika pengunjung belum login saat menekan tombol pesan slot PO, aplikasi mengarahkan ke halaman login/daftar UMKM terlebih dahulu (dan dapat meneruskan kembali ke item PO tujuan setelah berhasil masuk) guna mengurangi PO palsu.
- Setiap pembuatan akun, login, pemesanan slot PO, dan simulasi pembayaran DP memeriksa sesi pengguna di sisi server serta menyelaraskan identitas UMKM (**ID UMKM** dan **nama UMKM**) pada tabel `umkm_akun` dan `pesanan_po`.

## Pemisahan Tempat Login Admin & UMKM

- Halaman login **Admin** berada di rute terpisah (`/admin/login` -> `app/admin/login/page.jsx`) dengan alur autentikasi & Server Action tersendiri di `app/admin/actions.js` khusus pengelola katalog, kategori, ulasan, dan rekap PO.
- Halaman login & daftar **UMKM** berada di rute terpisah (`/umkm/login` -> `app/umkm/login/page.jsx`) dengan Server Action tersendiri di `app/umkm/actions.js` khusus pendaftaran/login akun UMKM sebelum pesan slot PO dan simulasi DP.
- Keduanya tidak disatukan dalam satu form/halaman login agar peran pengelola dan pembeli *buying group* tidak saling tertukar serta memudahkan proteksi rute dan sesi di server.