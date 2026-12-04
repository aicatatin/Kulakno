# User Story — Kulakno (Katalog Buying Group UMKM)

Setiap user story diberi nomor. Pakai nomor ini di prompt ("kerjakan US-01") dan di pesan commit (`US-01: katalog dari database`).

Setiap kriteria selesai diberi poin, dan jumlahnya sama dengan poin user story. User story dinyatakan selesai kalau semua kriterianya terpenuhi.

## Konteks Peran & Lingkup Aplikasi (Kulakno)

* **Peran di dalam aplikasi:**
  1. **Pengunjung / UMKM Pembeli:** Mendaftar akun jika belum punya (untuk mengurangi PO palsu), login jika sudah punya akun, melihat katalog PO *buying group*, mengecek sisa slot, memesan slot jika tersedia, melakukan simulasi pembayaran DP (contoh transfer / simulasi *payment gateway* ala Midtrans), menerima bukti/bill DP beserta keterangan, lalu melunasi sisa pembayaran via COD di luar aplikasi.
  2. **Admin (Pengelola Buying Group):** Menginput dan mengelola data barang/paket hasil negosiasi supplier (portal supplier berada di luar aplikasi), memantau slot PO yang otomatis berkurang saat pembayaran DP sukses, melihat daftar UMKM yang memesan PO barusan, serta mengekspor data pemesan PO ke CSV.

* **Catatan penyesuaian:** US-01 sampai US-06 dipertahankan persis sesuai standar kelulusan. Bagian lain diperbarui seperlunya agar sesuai alur PO *buying group* Kulakno dengan simulasi pembayaran DP, COD pelunasan di luar aplikasi, template WhatsApp CS, serta ekspor CSV data pemesan PO.

## Cara penilaian

* **Lulus:** US-01 sampai US-06 selesai (semua kriteria terpenuhi).
* **Bonus:** US-07 sampai US-55 hanya dihitung kalau kamu sudah lulus. Kerjakan berurutan sampai waktu atau kuota AI-mu habis; tidak semua harus selesai.
* **Poin:** US-01 sampai US-14 masing-masing 10 poin. US-15 sampai US-55 bernilai 5, 10, atau 15 poin sesuai beban kerjanya.
* Selain user story, ada penilaian keamanan & kualitas teknis (**K-01 sampai K-13**) serta jurnal prompt (`PROMPTS.md`).

## Wajib (Tidak Diubah — Syarat Lulus)

### US-01 Katalog dari database

Sebagai pengunjung, saya ingin melihat semua produk toko dalam satu halaman, supaya saya tahu apa saja yang dijual.

Bernilai 10 poin.

Kriteria selesai:

* Halaman `/` menampilkan semua produk dari tabel `produk` di Supabase, bukan dari `lib/data-contoh.js`. Kalau kamu mengerjakan paginasi (US-16) atau menyembunyikan produk nonaktif (US-32), kriteria ini tetap terpenuhi. (3 poin)
* Data diambil di sisi server. (2 poin)
* Setiap kartu menampilkan foto, kategori, nama, dan harga dalam format rupiah. (3 poin)
* Jika belum ada produk, halaman menampilkan pesan yang jelas. (2 poin)

### US-02 Detail produk

Sebagai pengunjung, saya ingin melihat detail satu produk, supaya saya yakin sebelum memesan.

Bernilai 10 poin.

Kriteria selesai:

* Halaman `/produk/[id]` menampilkan foto, kategori, nama, harga, dan deskripsi dari database. (6 poin)
* Produk yang tidak ada menampilkan halaman "tidak ditemukan". (4 poin)

### US-03 Pesan via WhatsApp

Sebagai pengunjung, saya ingin menekan satu tombol untuk memesan lewat WhatsApp, supaya saya tidak perlu mengetik ulang nama produk.

Bernilai 10 poin.

Kriteria selesai:

* Tombol "Pesan via WhatsApp" membuka WhatsApp ke nomor di `lib/toko.js`. (4 poin)
* Pesan sudah terisi otomatis dengan nama dan harga produk. (4 poin)
* Berfungsi di HP dan di laptop. (2 poin)

### US-04 Login admin

Sebagai admin, saya ingin masuk dengan email dan password, supaya hanya saya yang bisa mengelola toko.

Bernilai 10 poin.

Kriteria selesai:

* Login memakai Supabase Auth, diproses di server. (4 poin)
* Login berhasil mengarah ke `/admin`; login gagal menampilkan pesan yang jelas. (3 poin)
* Tombol "Keluar" mengakhiri sesi dan kembali ke halaman login. (3 poin)

### US-05 Ganti password

Sebagai admin, saya ingin mengganti password, supaya password bawaan tidak bisa dipakai orang lain.

Bernilai 10 poin.

Kriteria selesai:

* Form di `/admin/password` mengganti password admin yang sedang login. (4 poin)
* Password baru minimal 8 karakter dan harus sama dengan konfirmasinya. (3 poin)
* Menampilkan pesan berhasil atau pesan error yang jelas. (3 poin)

### US-06 Proteksi halaman admin

Sebagai admin, saya ingin halaman admin tertutup untuk orang lain, supaya data toko aman.

Bernilai 10 poin.

Kriteria selesai:

* Membuka halaman `/admin` mana pun tanpa login akan dialihkan ke `/admin/login`. (5 poin)
* Setiap aksi yang mengubah data memeriksa login di server. (5 poin)

## Format Template WhatsApp ke CS Kulakno (Isi Nama, UMKM, Kebutuhan)

Tombol chat WhatsApp diarahkan ke **CS Kulakno** dengan template terstruktur yang mewajibkan pengisian/penyesuaian **Nama**, **UMKM**, dan **Kebutuhannya**. Sebagai inspirasi topik kebutuhan, gunakan contoh berikut (bisa dipilih/disesuaikan sesuai kondisi):

* **Topik 1 — Request barang baru / barang belum ada di katalog:**

  ```text
  Halo CS Kulakno, saya ingin menghubungi CS:
  - Nama: [Isi Nama Anda]
  - UMKM: [Isi Nama UMKM / Usaha Anda]
  - Kebutuhan: Request barang — saya ingin mengajukan pengadaan [Nama Barang / Kemasan / Perkiraan Jumlah] untuk kebutuhan usaha kami.
  ```

* **Topik 2 — Tanya status PO / slot / jadwal buka kulakan:**

  ```text
  Halo CS Kulakno, saya ingin menghubungi CS:
  - Nama: [Isi Nama Anda]
  - UMKM: [Isi Nama UMKM / Usaha Anda]
  - Kebutuhan: Tanya status — mohon info status PO/slot/jadwal pengambilan untuk [Nama Item / Kode Pesanan] (atau info saat item sedang habis/penuh).
  ```

* **Topik 3 — Kendala DP / konfirmasi / bantuan lainnya:**

  ```text
  Halo CS Kulakno, saya ingin menghubungi CS:
  - Nama: [Isi Nama Anda]
  - UMKM: [Isi Nama UMKM / Usaha Anda]
  - Kebutuhan: Bantuan / kendala lainnya — [Jelaskan kendala pembayaran DP, perubahan data, atau pertanyaan lain].
  ```

## Bonus (Disesuaikan untuk Kulakno — Buying Group UMKM)

### US-07 List Produk Kulakan

Sebagai admin Kulakno, saya ingin daftar item bahan baku dan kemasan pada halaman `/admin` mengambil data langsung dari database.

Bernilai 10 poin.

Kriteria selesai:

* Daftar item *buying group* di `/admin` diambil dari database Supabase, bukan data contoh. (10 poin)

### US-08 Tambah produk kulakan

Sebagai admin Kulakno, saya ingin menambah item bahan baku atau kemasan hasil negosiasi supplier dari halaman admin.

Bernilai 10 poin.

Kriteria selesai:

* Form di `/admin/produk/baru` menyimpan item kulakan baru ke database. (5 poin)
* Setelah menyimpan, halaman kembali ke `/admin`. (2 poin)
* Aksinya terlindungi login: tanpa login ditolak oleh server. (3 poin)

### US-09 Ubah produk kulakan

Sebagai admin Kulakno, saya ingin mengubah data, harga, dan sisa slot item kulakan saat ada pembaruan dari supplier.

Bernilai 10 poin.

Kriteria selesai:

* Form di `/admin/produk/[id]/ubah` terisi data lama dari database. (4 poin)
* Perubahan tersimpan ke database. (3 poin)
* Aksinya terlindungi login: tanpa login ditolak oleh server. (3 poin)

### US-10 Hapus produk kulakan

Sebagai admin Kulakno, saya ingin menghapus item kulakan yang sudah tidak tersedia lagi.

Bernilai 10 poin.

Kriteria selesai:

* Tombol "Hapus" meminta konfirmasi sebelum menghapus. (4 poin)
* Item kulakan terhapus dari database. (3 poin)
* Aksinya terlindungi login: tanpa login ditolak oleh server. (3 poin)

### US-11 Filter kategori atau pencarian bahan/kemasan

Sebagai pengunjung (UMKM), saya ingin menyaring item berdasarkan kategori (misalnya Bahan Kering, Minyak & Cairan, Kemasan) atau mencari nama bahan baku.

Bernilai 10 poin.

Kriteria selesai:

* Pengunjung bisa menyaring item per kategori atau mencari nama item, dan hasilnya sesuai. (10 poin)

### US-12 Pilih jumlah slot/paket atau varian kemasan

Sebagai pengunjung (UMKM), saya ingin memilih jumlah slot PO atau varian kemasan sebelum memesan, dan pilihan itu ikut tertulis di pesan WhatsApp atau form pemesanan slot.

Bernilai 10 poin.

Kriteria selesai:

* Pengunjung bisa memilih jumlah slot/paket atau varian sebelum memesan (dengan batas tidak melebihi sisa slot tersedia). (5 poin)
* Pilihan jumlah/varian beserta estimasi nominal ikut tertulis pada ringkasan pesanan / pesan WhatsApp. (5 poin)

### US-13 PWA Kulakno

Sebagai pengunjung (UMKM), saya ingin memasang katalog Kulakno di layar HP seperti aplikasi agar mudah cek harga kulakan sewaktu-waktu. Ikon tersedia di `public/icons`.

Bernilai 10 poin.

Kriteria selesai:

* Ada web app manifest yang ditautkan di halaman. (4 poin)
* Ikon tersedia di `public/icons` dan dirujuk di manifest. (3 poin)
* Katalog Kulakno bisa di-install ke layar utama HP. (3 poin)

### US-14 Deskripsi item kulakan dibuat AI

Sebagai admin Kulakno, saya ingin membuat deskripsi spesifikasi item kulakan secara otomatis dengan AI (Gemini API) dari nama dan kategori item.

Bernilai 10 poin.

Kriteria selesai:

* Admin bisa membuat deskripsi otomatis dari nama dan kategori item. (4 poin)
* Gemini API dipanggil dari server, kunci tidak ada di browser. (3 poin)
* Hasilnya mengisi kolom deskripsi sebelum produk disimpan. (3 poin)

Catatan: bonus US-08, US-09, dan US-10 hanya dihitung jika aksinya terlindungi login.

## Bonus Lanjutan (Disesuaikan untuk Kulakno)

### US-15 Urutkan item kulakan

Sebagai pengunjung (UMKM), saya ingin mengurutkan item kulakan, supaya cepat menemukan harga grosir termurah atau gelombang kulakan terbaru.

Bernilai 5 poin.

Kriteria selesai:

* Ada pilihan urutan: termurah, termahal, terbaru. (3 poin)
* Urutan diterapkan saat mengambil data (query database), bukan hanya di tampilan. (2 poin)

### US-16 Paginasi atau muat lebih banyak

Sebagai pengunjung (UMKM), saya ingin daftar item kulakan tidak terlalu panjang, supaya halaman cepat dibuka di HP saat di tempat usaha.

Bernilai 10 poin.

Kriteria selesai:

* Daftar item dipecah per halaman atau ada tombol "muat lebih banyak". (4 poin)
* Pembatasan jumlah dilakukan di query database, bukan hanya disembunyikan. (3 poin)
* Navigasi antar halaman berfungsi dan jumlah halaman benar. (3 poin)

### US-17 Item kulakan terkait di halaman detail

Sebagai pengunjung (UMKM), saya ingin melihat bahan baku atau kemasan lain yang satu kategori di halaman detail, supaya bisa sekalian menggabungkan pesanan kulakan.

Bernilai 5 poin.

Kriteria selesai:

* Halaman detail menampilkan beberapa item lain dari kategori yang sama. (3 poin)
* Item yang sedang dibuka tidak ikut ditampilkan, dan data diambil dari database. (2 poin)

### US-18 Galeri beberapa foto item kulakan

Sebagai pengunjung (UMKM), saya ingin melihat beberapa foto satu item (misalnya foto kemasan luar, label komposisi/ukuran, dan isi dalam), supaya yakin dengan spesifikasi barang kulakan.

Bernilai 10 poin.

Kriteria selesai:

* Satu item bisa punya lebih dari satu foto. (4 poin)
* Halaman detail menampilkan galeri dengan foto utama dan gambar kecil. (3 poin)
* Pengunjung bisa berganti foto, dan item dengan satu foto tetap tampil normal. (3 poin)

### US-19 Status stok & slot PO

Sebagai pengunjung (UMKM), saya ingin tahu item mana yang slot PO-nya sudah penuh atau stoknya habis, serta tombol cepat ke CS WhatsApp bila barang kosong atau ingin pesan/request barang lain.

Bernilai 5 poin.

Kriteria selesai:

* Item punya jumlah sisa slot/stok di database. (2 poin)
* Item yang habis/penuh diberi penanda "Habis / Slot Penuh", tombol pesan slot dinonaktifkan/disembunyikan, dan tersedia opsi chat CS WhatsApp dengan template (Nama, UMKM, Kebutuhan) untuk tanya status/request barang lain. (3 poin)

### US-20 Harga eceran coret (hemat grosir) dan badge

Sebagai pengunjung (UMKM), saya ingin melihat perbandingan harga kulakan dengan harga eceran pasaran yang dicoret serta label item, supaya terlihat jelas selisih hematnya.

Bernilai 5 poin.

Kriteria selesai:

* Item bisa memiliki harga pembanding/normal yang tampil dicoret di kartu dan halaman detail. (3 poin)
* Badge seperti "Baru", "Terlaris", atau "Hemat Grosir" tampil berdasarkan data item. (2 poin)

### US-21 Keranjang kulakan, pesan semua via WhatsApp

Sebagai pengunjung (UMKM), saya ingin mengumpulkan beberapa bahan baku dan kemasan ke keranjang lalu mengirim rekap kulakan sekaligus ke WhatsApp admin/CS Kulakno.

Bernilai 15 poin.

Kriteria selesai:

* Ada tombol "Tambah ke keranjang" di kartu atau halaman detail. (4 poin)
* Keranjang bisa mengubah jumlah dan menghapus item, dan total harga kulakan benar. (4 poin)
* Isi keranjang bertahan saat pindah halaman. (4 poin)
* Satu tombol mengirim seluruh isi keranjang beserta rincian jumlah dan total estimasi dalam satu pesan WhatsApp ke nomor di `lib/toko.js`. (3 poin)

### US-22 Halaman Tentang Kulakno dan kontak koordinator

Sebagai pengunjung (UMKM), saya ingin tahu cara kerja *buying group* Kulakno, alur DP dan pelunasan COD di luar aplikasi, titik ambil, dan kontak koordinator.

Bernilai 5 poin.

Kriteria selesai:

* Ada halaman (misalnya `/tentang`) berisi profil Kulakno, alur PO & pembayaran DP + COD di luar aplikasi, alamat titik ambil, jam operasional, dan kontak admin/CS. (3 poin)
* Halaman tertaut dari navigasi atau footer. (2 poin)

### US-23 Bagikan atau salin link item kulakan

Sebagai pengunjung (UMKM), saya ingin membagikan link item kulakan ke sesama pelaku UMKM atau partner usaha, supaya kuota slot PO cepat terpenuhi.

Bernilai 5 poin.

Kriteria selesai:

* Halaman detail punya tombol bagikan atau salin link (Web Share API atau clipboard). (3 poin)
* Ada umpan balik setelah ditekan, misalnya "Link tersalin". (2 poin)

### US-24 Daftar belanja rutin (Favorit) tersimpan di browser

Sebagai pengunjung (UMKM), saya ingin menandai bahan baku yang rutin saya kulak sebagai favorit, supaya mudah dipesan ulang pada periode berikutnya.

Bernilai 10 poin.

Kriteria selesai:

* Ada tombol favorit di kartu atau halaman detail. (4 poin)
* Favorit tersimpan di browser dan bertahan setelah halaman dimuat ulang. (3 poin)
* Ada tampilan yang hanya berisi item favorit. (3 poin)

### US-25 Mode gelap

Sebagai pengunjung (UMKM), saya ingin memilih tampilan gelap, supaya nyaman mengecek harga bahan baku di malam hari setelah tutup toko.

Bernilai 10 poin.

Kriteria selesai:

* Ada tombol untuk berpindah antara mode terang dan gelap. (4 poin)
* Pilihan diingat setelah halaman dimuat ulang. (3 poin)
* Semua teks tetap terbaca di kedua mode. (3 poin)

### US-26 Metadata SEO dan Open Graph

Sebagai admin Kulakno, saya ingin link item kulakan tampil rapi dengan foto dan harga saat dibagikan ke grup WhatsApp paguyuban UMKM.

Bernilai 5 poin.

Kriteria selesai:

* Halaman detail memakai `generateMetadata` untuk judul dan deskripsi yang sesuai item. (3 poin)
* Open Graph memuat nama dan foto item. (2 poin)

### US-27 sitemap.xml dan robots.txt

Sebagai admin Kulakno, saya ingin mesin pencari menemukan semua halaman item kulakan, supaya UMKM lokal lebih mudah menemukan Kulakno.

Bernilai 5 poin.

Kriteria selesai:

* `sitemap.xml` dibuat dari database dan memuat halaman item kulakan. (3 poin)
* `robots.txt` valid dan menunjuk ke sitemap. (2 poin)

### US-28 Halaman 404 dan loading kustom

Sebagai pengunjung (UMKM), saya ingin pesan yang ramah saat halaman tidak ada atau katalog sedang dimuat.

Bernilai 5 poin.

Kriteria selesai:

* Ada `not-found.jsx` kustom dengan tautan kembali ke beranda Kulakno. (3 poin)
* Ada `loading.jsx` atau skeleton di halaman yang mengambil data. (2 poin)

### US-29 Upload foto item ke Supabase Storage

Sebagai admin Kulakno, saya ingin mengunggah foto produk dari HP atau komputer saat mendata penawaran supplier, supaya tidak perlu mengisi link foto manual.

Bernilai 15 poin.

Kriteria selesai:

* Form produk punya input file foto. (4 poin)
* File diunggah ke Supabase Storage dari server, kunci tidak ada di browser. (4 poin)
* URL foto tersimpan di item dan foto tampil di katalog. (4 poin)
* Tipe file (gambar) dan ukuran maksimal divalidasi dengan pesan error yang jelas. (3 poin)

### US-30 Dashboard ringkasan admin Kulakno

Sebagai admin Kulakno, saya ingin melihat ringkasan katalog kulakan di dashboard, supaya tahu jumlah item aktif, sisa slot, dan sebaran per kategori sekilas.

Bernilai 10 poin.

Kriteria selesai:

* `/admin` menampilkan jumlah item kulakan dari database. (4 poin)
* Menampilkan jumlah item per kategori. (3 poin)
* Hanya bisa dibuka setelah login. (3 poin)

### US-31 Kelola kategori kulakan

Sebagai admin Kulakno, saya ingin mengatur daftar kategori (misalnya Bahan Pokok, Kemasan Cup & Box, Bumbu & Saus), supaya katalog terkelompok rapi.

Bernilai 15 poin.

Kriteria selesai:

* Admin bisa menambah kategori. (4 poin)
* Admin bisa mengubah nama kategori. (3 poin)
* Admin bisa menghapus kategori, dan kategori yang masih dipakai item ditolak atau ditangani dengan jelas. (4 poin)
* Daftar kategori di form produk berasal dari data ini, dan semua aksi memeriksa login di server. (4 poin)

### US-32 Aktif atau nonaktifkan item kulakan

Sebagai admin Kulakno, saya ingin menyembunyikan item yang sedang tidak buka PO tanpa menghapusnya, supaya bisa diaktifkan kembali pada gelombang kulakan berikutnya.

Bernilai 10 poin.

Kriteria selesai:

* Ada tombol aktif atau nonaktif untuk item di halaman admin. (4 poin)
* Item nonaktif tidak muncul di katalog publik, dan halaman detailnya menampilkan "tidak ditemukan". (3 poin)
* Aksinya memeriksa login di server. (3 poin)

### US-33 Cari dan paginasi di list admin

Sebagai admin Kulakno, saya ingin mencari item di halaman admin, supaya cepat memperbarui harga atau slot saat ada info dari supplier.

Bernilai 10 poin.

Kriteria selesai:

* Ada kolom cari di `/admin` yang menyaring lewat query database. (4 poin)
* Daftar item dipaginasi. (3 poin)
* Kata kunci dan nomor halaman tersimpan di URL, jadi tetap ada setelah dimuat ulang. (3 poin)

### US-34 Validasi form admin di server

Sebagai admin Kulakno, saya ingin form menolak data yang keliru (seperti harga kosong atau minus, atau slot negatif), supaya katalog tidak memuat data rusak.

Bernilai 10 poin.

Kriteria selesai:

* Server memvalidasi input: nama wajib, harga angka positif. (4 poin)
* Pesan error tampil per field di bawah input yang salah. (3 poin)
* Nilai yang sudah diisi tidak hilang saat terjadi error. (3 poin)

### US-35 Ekspor data pemesan PO ke CSV

Sebagai admin Kulakno, saya ingin mengunduh data orang/UMKM yang memesan PO ke CSV, supaya mudah direkap atau dicocokkan saat serah-terima dan pelunasan COD.

Bernilai 10 poin.

Kriteria selesai:

* Ada tombol "Ekspor CSV" yang mengunduh data pemesan PO (bukan daftar barang/produk; input barang tetap di form/kelola produk). (4 poin)
* CSV dibuat di server berisi data pemesan PO (**ID UMKM**, **nama UMKM**, **pesan apa**, **jumlah**, **supplier siapa**, serta info DP/COD/waktu pesan bila ada) dengan kolom/header jelas serta karakter khusus (koma, kutip) aman. (3 poin)
* Endpoint memeriksa login: tanpa login ditolak. (3 poin)

### US-36 Terakhir dilihat

Sebagai pengunjung (UMKM), saya ingin melihat item kulakan yang baru saya buka, supaya mudah membandingkan kembali sebelum memesan.

Bernilai 5 poin.

Kriteria selesai:

* Item yang dibuka tersimpan di browser dengan batas jumlah tertentu. (3 poin)
* Bagian "Terakhir dilihat" tampil di beranda dan tidak muncul bila masih kosong. (2 poin)

### US-37 Bandingkan 2 item kulakan

Sebagai pengunjung (UMKM), saya ingin membandingkan dua item kulakan secara berdampingan, supaya memilih yang paling efisien untuk usaha saya.

Bernilai 15 poin.

Kriteria selesai:

* Pengunjung bisa memilih dua item untuk dibandingkan. (4 poin)
* Halaman perbandingan menampilkan kedua item berdampingan: foto, kategori, harga, deskripsi. (4 poin)
* Memilih lebih dari dua ditolak dengan pesan atau menggantikan pilihan lama. (4 poin)
* Item yang tidak ada ditangani dengan jelas, misalnya halaman "tidak ditemukan". (3 poin)

### US-38 Ulasan dan rating kualitas barang

Sebagai pengunjung (UMKM), saya ingin memberi ulasan dan rating kualitas barang kulakan yang pernah saya terima, supaya membantu UMKM lain menilai kualitas supplier.

Bernilai 15 poin.

Kriteria selesai:

* Form ulasan (nama usaha/pemesan, rating 1 sampai 5, komentar) tampil di halaman detail. (4 poin)
* Ulasan disimpan ke database lewat Server Action dengan validasi di server. (4 poin)
* Daftar ulasan dan rata-rata rating tampil di halaman detail. (4 poin)
* Ada perlindungan spam dasar: batas panjang dan honeypot atau batas kiriman. (3 poin)

### US-39 Moderasi ulasan di admin

Sebagai admin Kulakno, saya ingin mengelola ulasan masuk, supaya ulasan spam atau tidak pantas tidak tampil di halaman publik.

Bernilai 10 poin.

Kriteria selesai:

* Ada halaman admin yang menampilkan semua ulasan. (4 poin)
* Admin bisa menyembunyikan atau menghapus ulasan, dengan login diperiksa di server. (3 poin)
* Ulasan yang disembunyikan tidak tampil di halaman publik dan tidak dihitung di rata-rata rating. (3 poin)

### US-40 Catat klik chat CS WhatsApp

Sebagai admin Kulakno, saya ingin tahu item atau topik mana yang paling sering diklik tombol chat CS WhatsApp oleh UMKM, supaya bisa memprioritaskan negosiasi kuota atau menyiapkan respons CS.

Bernilai 10 poin.

Kriteria selesai:

* Klik tombol chat CS WhatsApp tercatat di tabel database (produk/topik dan waktu). (4 poin)
* Pencatatan lewat Server Action atau route handler dan tidak menghambat pembukaan WhatsApp. (3 poin)
* Tidak menyimpan data pribadi pengunjung. (3 poin)

### US-41 Item kulakan paling diminati di dashboard

Sebagai admin Kulakno, saya ingin melihat 5 item dengan klik pesan terbanyak di dashboard, supaya tahu bahan baku utama yang paling dibutuhkan anggota UMKM.

Bernilai 10 poin.

Kriteria selesai:

* Dashboard menampilkan 5 item dengan klik pesan terbanyak. (4 poin)
* Angkanya dihitung dari tabel pencatatan klik di database. (3 poin)
* Jika belum ada data, tampil pesan yang jelas. (3 poin)

### US-42 Banner gelombang PO / promo kulakan di beranda

Sebagai admin Kulakno, saya ingin memasang banner informasi gelombang PO kulakan atau promo potongan ongkir/supplier di beranda, supaya UMKM tahu jadwal tutup order.

Bernilai 10 poin.

Kriteria selesai:

* Admin bisa membuat dan mengubah banner (judul, teks, gambar, tautan), dengan login diperiksa di server. (4 poin)
* Beranda menampilkan banner aktif dari database. (3 poin)
* Banner bisa dinonaktifkan, dan banner nonaktif tidak tampil. (3 poin)

### US-43 Pengaturan profil Kulakno dari admin

Sebagai admin Kulakno, saya ingin mengubah nama layanan, nomor WhatsApp CS, jam operasional, dan alamat titik ambil tanpa mengedit kode.

Bernilai 15 poin.

Kriteria selesai:

* Halaman admin mengubah nama toko/platform, nomor WhatsApp CS, jam buka, dan alamat, tersimpan di database. (4 poin)
* Tombol chat CS WhatsApp memakai nomor dari pengaturan ini, dengan `lib/toko.js` sebagai cadangan. (4 poin)
* Halaman publik (header, footer, tentang) memakai nama dan jam buka dari database. (4 poin)
* Nomor WhatsApp divalidasi, dan aksinya memeriksa login di server. (3 poin)

### US-44 Kelola akun admin Kulakno

Sebagai admin utama Kulakno, saya ingin menambah rekan admin lain untuk membantu input katalog dan memperbarui harga, supaya pekerjaan operasional terbagi.

Bernilai 15 poin.

Kriteria selesai:

* Admin bisa menambah admin baru lewat Supabase Auth. (4 poin)
* Daftar admin tampil di halaman admin. (4 poin)
* Admin bisa menonaktifkan atau menghapus admin lain, tapi tidak akunnya sendiri. (4 poin)
* Semua aksi diperiksa di server. (3 poin)

### US-45 Log aktivitas admin

Sebagai admin Kulakno, saya ingin melihat riwayat perubahan data katalog dan harga, supaya tahu siapa mengubah apa dan kapan.

Bernilai 10 poin.

Kriteria selesai:

* Tambah, ubah, dan hapus item mencatat log: siapa, aksi, dan kapan. (4 poin)
* Halaman admin menampilkan 50 log terakhir. (3 poin)
* Tanpa login log tidak bisa diakses. (3 poin)

### US-46 Impor item kulakan dari CSV

Sebagai admin Kulakno, saya ingin mengunggah daftar penawaran barang dan harga dari supplier dalam format CSV sekaligus, supaya tidak perlu input satu per satu secara manual.

Bernilai 15 poin.

Kriteria selesai:

* Ada form unggah CSV di admin, dengan login diperiksa di server. (4 poin)
* Setiap baris divalidasi (kolom wajib, harga angka), dan baris yang salah dilaporkan beserta nomor barisnya. (4 poin)
* Baris yang valid disimpan sekaligus ke database. (4 poin)
* Ringkasan hasil (berhasil dan gagal) ditampilkan. (3 poin)

### US-47 Atur urutan tampil item kulakan

Sebagai admin Kulakno, saya ingin mengatur urutan tampil item, supaya item yang slot-nya hampir habis atau paling mendesak tampil di posisi atas.

Bernilai 10 poin.

Kriteria selesai:

* Item punya kolom urutan di database. (4 poin)
* Admin bisa menaikkan dan menurunkan urutan item. (3 poin)
* Katalog publik mengikuti urutan tersebut. (3 poin)

### US-48 Varian kemasan atau harga bertingkat (tier grosir)

Sebagai pengunjung (UMKM), saya ingin memilih paket satuan kemasan (misalnya 1 bal, 1 dus, atau 1 karung) dengan harga yang sesuai, supaya memesan sesuai kapasitas modal dan penyimpanan.

Bernilai 15 poin.

Kriteria selesai:

* Ada tabel varian di database (produk, nama varian, harga). (4 poin)
* Admin bisa mengelola varian per item. (4 poin)
* Halaman detail menampilkan pilihan varian, dan harga berubah sesuai pilihan. (4 poin)
* Pesan WhatsApp memuat varian dan harga yang dipilih. (3 poin)

### US-49 Halaman per kategori

Sebagai pengunjung (UMKM), saya ingin membuka halaman khusus satu kategori bahan baku/kemasan, supaya link kategori tersebut bisa langsung dibagikan ke grup UMKM terkait.

Bernilai 10 poin.

Kriteria selesai:

* Halaman `/kategori/[slug]` menampilkan item kategori itu dari database. (4 poin)
* Kategori yang tidak ada menampilkan "tidak ditemukan". (3 poin)
* Nama kategori di kartu atau halaman detail tertaut ke halaman tersebut. (3 poin)

### US-50 Asisten AI tanya jawab produk kulakan

Sebagai pengunjung (UMKM), saya ingin bertanya seputar spesifikasi bahan baku, ukuran kemasan, atau ketentuan item di halaman detail, supaya mendapat jawaban cepat tanpa menunggu balasan chat admin.

Bernilai 15 poin.

Kriteria selesai:

* Ada kotak tanya di halaman detail item. (4 poin)
* Jawaban dari LLM dipanggil dari server, kunci tidak ada di browser, dan jawabannya hanya berdasar data item tersebut. (4 poin)
* Panjang pertanyaan dibatasi, dan error atau timeout ditangani dengan pesan yang jelas. (4 poin)
* Ada pembatasan kiriman dasar agar tidak disalahgunakan. (3 poin)

## Alur Pendaftaran/Login UMKM, Pemesanan Slot PO, Simulasi Pembayaran DP & COD (Khusus Alur Buying Group)

### US-51 Daftar & login akun UMKM (mencegah PO palsu)

Sebagai pengunjung UMKM, saya ingin mendaftar akun jika belum punya dan login jika sudah punya akun sebelum memesan slot PO, supaya pemesanan lebih terverifikasi dan mengurangi PO palsu.

Bernilai 10 poin.

Kriteria selesai:

* Tersedia alur daftar akun baru (nama UMKM/pemilik, kontak/email, password) dan login untuk akun yang sudah terdaftar. (4 poin)
* Pemesanan slot PO memeriksa status akun UMKM yang login; jika belum login, pengunjung diarahkan ke halaman login/daftar terlebih dahulu. (3 poin)
* Validasi input dan pesan error/sukses tampil jelas di sisi server maupun klien. (3 poin)

### US-52 Pesan slot PO jika tersedia & simulasi pembayaran DP (contoh transfer / ala Midtrans)

Sebagai UMKM yang sudah login, saya ingin memesan slot PO pada item yang masih memiliki sisa slot, lalu diarahkan ke halaman simulasi pembayaran DP (contoh transfer bank / simulasi *payment gateway* ala Midtrans) untuk menguji alur bayar DP.

Bernilai 15 poin.

Kriteria selesai:

* UMKM hanya bisa memesan sejumlah slot yang tidak melebihi sisa slot tersedia pada item yang dipilih. (4 poin)
* Setelah konfirmasi pesan slot, UMKM diarahkan ke halaman simulasi pembayaran DP yang menampilkan rincian nominal DP, total harga item, sisa pelunasan COD, serta opsi simulasi metode bayar (misalnya transfer VA/bank atau simulasi status *settlement*/sukses ala Midtrans). (5 poin)
* Simulasi pembayaran dapat diselesaikan (sukses) atau dibatalkan/gagal dengan status yang jelas dan tercatat. (6 poin)

### US-53 Pengurangan slot otomatis & surat/bill DP + keterangan saat pembayaran sukses

Sebagai UMKM yang simulasi pembayaran DP-nya sukses, saya ingin sisa slot pada item katalog otomatis berkurang sesuai jumlah yang dipesan, serta keluar surat/bill DP beserta keterangan (termasuk info pelunasan sisa secara COD di luar aplikasi).

Bernilai 15 poin.

Kriteria selesai:

* Saat simulasi pembayaran DP dinyatakan sukses, sisa slot pada item yang dipilih di katalog otomatis berkurang sesuai jumlah slot yang dipesan (dan dicegah agar tidak minus / melebihi kuota). (5 poin)
* Muncul halaman/tampilan surat atau *bill* DP yang memuat nomor tagihan/invoice simulasi, identitas UMKM (**ID UMKM** & **nama UMKM**), pesanan (**pesan apa** & **jumlah**), **supplier siapa**, nominal DP terbayar, sisa tagihan COD, tanggal/waktu, dan keterangan bahwa pelunasan sisa dilakukan saat COD di luar aplikasi. (6 poin)
* Surat/bill DP dapat dicetak/diunduh atau dilihat ulang oleh UMKM terkait. (4 poin)

### US-54 Masuk ke daftar pesanan PO di admin & pelunasan sisa COD di luar aplikasi

Sebagai admin Kulakno, saya ingin melihat UMKM yang baru saja memesan dan menyelesaikan DP PO beserta rincian pesanan dan COD-nya, sementara proses serah-terima barang dan pembayaran sisa secara COD dilakukan di luar aplikasi.

Bernilai 10 poin.

Kriteria selesai:

* Pesanan PO yang DP-nya sukses langsung muncul di daftar/rekap pesanan pada halaman `/admin` dengan informasi inti: **ID UMKM**, **nama UMKM**, **pesan apa** (item/paket PO), **jumlah** (slot/unit), dan **supplier siapa** (beserta info DP/sisa COD bila ada). (5 poin)
* Terdapat keterangan/status yang jelas bahwa sisa pembayaran diselesaikan melalui COD di luar aplikasi (tidak memproses pelunasan COD atau pencatatan akuntansi/ERP penuh di dalam aplikasi). (5 poin)

### US-55 Tombol chat ke CS WhatsApp dengan template Nama, UMKM & Kebutuhan

Sebagai pengunjung UMKM, saya ingin punya tombol chat ke CS WhatsApp dengan template siap pakai berisi **Nama**, **UMKM**, dan **Kebutuhan** (dengan inspirasi topik seperti request barang, tanya status, dll.) baik saat barang/slot kosong maupun saat butuh bantuan CS.

Bernilai 5 poin.

Kriteria selesai:

* Tersedia tombol chat CS WhatsApp yang membuka template pesan dengan field **Nama**, **UMKM**, dan **Kebutuhan** (termasuk inspirasi topik seperti request barang, tanya status, dll.) dan tetap berfungsi di HP maupun laptop. (3 poin)
* Tombol ini mudah diakses ketika barang/slot habis/penuh atau saat UMKM ingin menghubungi CS tanpa mengetik ulang format dari nol. (2 poin)

## Kriteria Keamanan & Kualitas Teknis (K-01 sampai K-13)

Selain penyelesaian *user story*, aplikasi Kulakno dievaluasi berdasarkan standar keamanan dan kualitas teknis berikut:

1. **K-01 Rahasia & Environment Variables Aman:** Tidak ada `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, atau kredensial rahasia lain yang bocor ke kode *client/browser* (tidak memakai awalan `NEXT_PUBLIC_` untuk kunci rahasia), dan file `.env*` tidak ikut ter-commit ke repositori Git.
2. **K-02 Perlindungan Rute Admin (Middleware / Server Check):** Seluruh rute di bawah `/admin` (kecuali `/admin/login`) memeriksa sesi autentikasi di sisi server dan mengalihkan pengguna yang belum login ke `/admin/login`.
3. **K-03 Otorisasi Mutasi Data di Server:** Semua *Server Action* dan *Route Handler* yang menambah, mengubah, mengaktifkan/menonaktifkan, mengimpor data barang, memproses slot/DP, mengekspor CSV pemesan PO, atau menghapus data selalu memverifikasi sesi/otorisasi yang sesuai di server sebelum menyentuh database.
4. **K-04 Row Level Security (RLS) Supabase Aktif:** Kebijakan RLS diaktifkan pada tabel publik (`produk`, `kategori`, `ulasan`, `banner`, `pengaturan`, `pesanan_po`, dll.) sehingga akses anonim hanya dapat membaca data publik yang diizinkan dan tidak bisa memodifikasi atau menghapus data secara langsung lewat API publik.
5. **K-05 Validasi & Sanitasi Input di Server:** Semua input pengguna dan admin (akun UMKM, jumlah slot, nominal DP, nama item, harga positif, nomor WhatsApp, ulasan, parameter URL) divalidasi tipe, panjang, dan formatnya di sisi server untuk mencegah data rusak maupun *injection*.
6. **K-06 Pencegahan XSS & Keamanan Rendering:** Tidak merender HTML mentah dari input pengguna/admin secara tidak aman (`dangerouslySetInnerHTML` dihindari atau disanitasi ketat); seluruh teks deskripsi, surat/bill DP, dan ulasan di-escape secara bawaan.
7. **K-07 Keamanan Unggah File (Storage):** Unggahan gambar memvalidasi MIME type asli (hanya format gambar yang diizinkan seperti JPG, PNG, WebP), membatasi ukuran file, dan diproses melalui jalur terautentikasi.
8. **K-08 Keamanan Integrasi AI (Gemini API):** Pemanggilan Gemini API hanya dilakukan di sisi server dengan pembatasan panjang *prompt*, penanganan *timeout*/error yang aman, serta pembatasan konteks agar AI hanya menjawab berdasarkan data produk Kulakno.
9. **K-09 Perlindungan Anti-Spam & Rate Limiting Dasar:** Fitur publik yang menulis ke database atau memanggil AI (seperti pendaftaran akun, form ulasan US-38, atau tanya jawab AI US-50) memiliki pembatasan/validasi dasar agar tidak disalahgunakan secara masif.
10. **K-10 Integritas Transaksi & Kuota Slot PO:** Pengurangan slot PO saat simulasi pembayaran DP sukses dilakukan dengan pengecekan ketersediaan slot di sisi server agar tidak terjadi *race condition* atau slot bernilai negatif.
11. **K-11 Konsistensi Status & Rekap Pesanan PO:** Status pembayaran DP (sukses/gagal/batal), data pesanan PO (**ID UMKM**, **nama UMKM**, **pesan apa**, **jumlah**, **supplier siapa**), nominal DP, sisa tagihan COD, dan catatan pelunasan COD di luar aplikasi tercatat secara konsisten tanpa kebocoran data sensitif antar-UMKM.
12. **K-12 Keamanan Akses Ekspor & Log Admin:** Endpoint ekspor CSV data pemesan PO (US-35) serta halaman/endpoint log aktivitas admin (US-45) hanya bisa diakses oleh admin terautentikasi dan terlindungi dari akses anonim.
13. **K-13 Stabilitas Build, Konfigurasi & Kebersihan Kode:** Proyek dapat di-build tanpa error fatal, tidak menyisakan *debug log*/kredensial uji coba berbahaya, serta menggunakan kode `US-xx` dan `K-xx` secara konsisten di *prompt* maupun pesan *commit* (`PROMPTS.md`).