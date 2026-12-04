# Jurnal Prompt — Kulakno

> **Arahan untuk AI / Agent sebelum mengerjakan:** Baca dan ikuti aturan serta konteks pada `user-stories.md` terlebih dahulu (termasuk alur peran UMKM & Admin, aturan kelulusan US-01 s.d. US-06, fitur US-07 s.d. US-55, serta kriteria keamanan & kualitas K-01 s.d. K-13) sebelum menjalankan setiap prompt di bawah ini.

Catat prompt penting selama membangun aplikasi: apa yang kamu minta, hasilnya, dan perbaikan yang dilakukan. Beri tanda **\[SENDIRI\]** untuk prompt yang kamu tulis sendiri (bukan dari lembar kerja).

## US-01 Katalog dari database

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-01. Ambil semua produk dari tabel `produk` di Supabase di sisi server untuk halaman `/`. Tampilkan foto, kategori, nama, dan harga format Rupiah di tiap kartu, serta pesan jelas jika belum ada produk.

**Hasil:**
Halaman `/` mengambil data produk dari tabel `produk` di Supabase di sisi server, menampilkan foto, kategori, nama, dan harga dalam format Rupiah di tiap kartu, serta menampilkan pesan kosong yang jelas bila belum ada produk.

**Perbaikan:**
Menambahkan fallback gambar/ikon bila URL foto kosong, merapikan format mata uang Rupiah (`Intl.NumberFormat('id-ID')`), dan memastikan data contoh tidak dipakai lagi.

## US-02 Detail produk

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-02. Buat halaman `/produk/[id]` yang mengambil foto, kategori, nama, harga, dan deskripsi dari database, serta tampilkan halaman tidak ditemukan jika produk tidak ada.

**Hasil:**
Halaman `/produk/[id]` menampilkan detail foto, kategori, nama, harga, dan deskripsi dari database Supabase, serta memanggil halaman tidak ditemukan bila ID produk tidak ada.

**Perbaikan:**
Menangani ID produk yang tidak valid/tidak ditemukan agar mengarah ke `notFound()` dengan rapi tanpa error runtime.

## US-03 Pesan via WhatsApp

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-03. Buat tombol Pesan via WhatsApp ke nomor CS di `lib/toko.js` dengan template otomatis berisi Nama, UMKM, dan Kebutuhan (inspirasi topik: request barang, tanya status, kendala lain), serta nama dan harga produk yang jalan di HP dan laptop.

**Hasil:**
Tombol WhatsApp menghasilkan tautan `wa.me` ke nomor CS di `lib/toko.js` dengan template terisi Nama, UMKM, Kebutuhan (beserta inspirasi topik), dan info produk, dan dapat dibuka di HP maupun laptop.

**Perbaikan:**
Melakukan encoding URL (`encodeURIComponent`) pada teks template agar baris baru dan karakter khusus tidak terpotong di WhatsApp web maupun aplikasi HP.

## US-04 Login admin

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-04. Buat login admin pakai Supabase Auth di server, arahkan ke `/admin` jika sukses, tampilkan pesan jelas jika gagal, dan sediakan tombol Keluar untuk mengakhiri sesi ke halaman login.

**Hasil:**
Halaman login admin memproses autentikasi lewat Supabase Auth di server, mengarahkan ke `/admin` saat berhasil, menampilkan pesan error yang jelas saat gagal, dan menyediakan tombol Keluar untuk mengakhiri sesi.

**Perbaikan:**
Menyinkronkan cookie sesi di server setelah login/logout dan membersihkan pesan error saat form dikirim ulang.

## US-05 Ganti password

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-05. Buat form ganti password di `/admin/password` untuk admin yang login, wajib minimal 8 karakter dan sama dengan konfirmasi, lalu tampilkan pesan sukses atau error yang jelas.

**Hasil:**
Halaman `/admin/password` memvalidasi panjang minimal 8 karakter dan kecocokan password baru dengan konfirmasinya, memperbarui password admin via Supabase Auth, serta menampilkan pesan sukses atau error.

**Perbaikan:**
Menambahkan validasi sisi server dan klien agar tidak mengirim permintaan jika password baru kurang dari 8 karakter atau tidak sama dengan konfirmasi.

## US-06 Proteksi halaman admin

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-06. Lindungi semua halaman `/admin` agar mengalihkan ke `/admin/login` jika belum login, dan pastikan setiap aksi pengubah data memeriksa sesi login di server.

**Hasil:**
Akses ke rute `/admin` tanpa sesi login dialihkan ke `/admin/login`, dan setiap Server Action/endpoint pengubah data memeriksa sesi admin di server sebelum eksekusi.

**Perbaikan:**
Memastikan pengecekan sesi dilakukan ulang pada tiap mutasi data di server, bukan hanya mengandalkan pengecekan tampilan di sisi klien.

## US-07 List Produk Kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-07. Ambil daftar produk di halaman `/admin` langsung dari database, bukan data contoh.

**Hasil:**
Daftar item kulakan pada `/admin` dimuat langsung dari database Supabase dengan data terbaru.

**Perbaikan:**
Menambahkan revalidasi cache (`revalidatePath`) setelah perubahan data agar daftar di `/admin` langsung mencerminkan data terbaru.

## US-08 Tambah produk kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-08. Buat form tambah produk di `/admin/produk/baru` (termasuk info supplier/slot bila ada), simpan ke database dengan cek login di server, lalu kembali ke `/admin`.

**Hasil:**
Form di `/admin/produk/baru` menyimpan item kulakan baru ke database setelah memverifikasi login admin di server dan mengarahkan kembali ke `/admin`.

**Perbaikan:**
Menormalisasi tipe angka untuk harga dan kuota/slot serta menolak akses jika tidak ada sesi admin yang valid.

## US-09 Ubah produk kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-09. Buat form ubah produk di `/admin/produk/[id]/ubah` terisi data lama, simpan perubahan ke database, dan lindungi aksinya dengan cek login di server.

**Hasil:**
Form `/admin/produk/[id]/ubah` memuat data lama item kulakan, menyimpan perubahan ke database, dan memeriksa login admin di server.

**Perbaikan:**
Menangani kasus ID produk yang tidak ditemukan dan memastikan field yang tidak diubah tetap mempertahankan nilai sebelumnya.

## US-10 Hapus produk kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-10. Tambahkan tombol Hapus produk dengan konfirmasi dulu, hapus data di database, dan periksa login di server.

**Hasil:**
Tombol Hapus meminta konfirmasi terlebih dahulu, menghapus item dari database, dan memverifikasi sesi login admin di server.

**Perbaikan:**
Menambahkan penanganan error jika item terkait relasi data atau gagal dihapus di database agar tampil pesan yang jelas.

## US-11 Filter kategori atau pencarian bahan/kemasan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-11. Tambahkan filter kategori dan pencarian nama produk di katalog dengan hasil yang sesuai.

**Hasil:**
Pengunjung dapat menyaring item kulakan berdasarkan kategori maupun kata kunci pencarian nama item dengan hasil yang sesuai.

**Perbaikan:**
Menjaga sinkronisasi filter kategori dan kata kunci pencarian agar tetap konsisten saat digabung atau direset.

## US-12 Pilih jumlah slot/paket atau varian kemasan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-12. Tambahkan pilihan jumlah atau varian sebelum pesan dan sertakan pilihannya di pesan WhatsApp.

**Hasil:**
Pengunjung dapat memilih jumlah slot/paket atau varian sebelum memesan, dan pilihan tersebut ikut tercantum pada pesan/ringkasan pemesanan.

**Perbaikan:**
Membatasi jumlah pilihan agar tidak melebihi ketersediaan slot/stok dan menghitung ulang total estimasi secara otomatis.

## US-13 PWA Kulakno

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-13. Pasang web app manifest yang merujuk ikon di `public/icons` agar katalog bisa di-install ke layar utama HP.

**Hasil:**
Web app manifest terpasang dan merujuk ke ikon di `public/icons` sehingga katalog Kulakno siap di-install ke layar utama HP.

**Perbaikan:**
Memastikan path ikon di manifest sesuai dengan berkas di `public/icons` dan menyertakan ukuran ikon yang dibutuhkan.

## US-14 Deskripsi item kulakan dibuat AI

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-14. Buat fitur generate deskripsi produk otomatis dari nama dan kategori memakai Gemini API lewat server (kunci aman di server) dan isi ke kolom deskripsi sebelum simpan.

**Hasil:**
Tombol generate deskripsi memanggil Gemini API melalui endpoint/Server Action di server dengan kunci API tersimpan aman di server dan mengisi hasil deskripsi ke form sebelum disimpan.

**Perbaikan:**
Menambahkan penanganan error/timeout saat respons AI lambat atau gagal tanpa mengekspos kunci API ke sisi klien.

## US-15 Urutkan item kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-15. Tambahkan urutan produk termurah, termahal, dan terbaru langsung pada query pengambilan data.

**Hasil:**
Pilihan urutan termurah, termahal, dan terbaru diterapkan langsung pada query database.

**Perbaikan:**
Menetapkan urutan bawaan (`terbaru`) saat parameter urutan kosong atau tidak dikenali.

## US-16 Paginasi atau muat lebih banyak

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-16. Tambahkan paginasi atau tombol muat lebih banyak di query database dengan navigasi dan jumlah halaman yang tepat.

**Hasil:**
Daftar item dipaginasi/dibatasi langsung lewat query database dengan navigasi halaman dan jumlah halaman yang akurat.

**Perbaikan:**
Menghitung total halaman berdasarkan jumlah item hasil filter dan memastikan nomor halaman di luar rentang ditangani dengan aman.

## US-17 Item kulakan terkait di halaman detail

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-17. Tampilkan produk terkait satu kategori di halaman detail dari database tanpa menyertakan produk yang sedang dibuka.

**Hasil:**
Halaman detail menampilkan beberapa item lain dalam kategori yang sama dari database tanpa menampilkan item yang sedang dibuka.

**Perbaikan:**
Membatasi jumlah item terkait (misalnya 3–4 item) agar tata letak halaman detail tetap ringkas.

## US-18 Galeri beberapa foto item kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-18. Dukung beberapa foto per produk dengan galeri foto utama dan thumbnail di halaman detail, tetap normal untuk 1 foto.

**Hasil:**
Halaman detail mendukung galeri foto utama dan thumbnail untuk produk multi-foto sekaligus tetap rapi bila hanya memiliki satu foto.

**Perbaikan:**
Menyaring URL foto kosong/tidak valid dan menandai thumbnail aktif secara visual saat diklik.

## US-19 Status stok & slot PO

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-19. Tambahkan status/jumlah stok atau slot di database, beri label Habis saat kosong, dan nonaktifkan atau sembunyikan tombol pesan.

**Hasil:**
Item menampilkan sisa slot/stok dari database, memberi label Habis/Slot Penuh saat kosong, serta menonaktifkan/menyembunyikan tombol pesan slot.

**Perbaikan:**
Menambahkan akses cepat ke template chat CS WhatsApp saat slot/barang habis agar UMKM tetap bisa tanya status atau request barang lain.

## US-20 Harga eceran coret (hemat grosir) dan badge

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-20. Dukung harga coret untuk diskon dan badge Baru atau Terlaris berdasarkan data produk.

**Hasil:**
Kartu katalog dan halaman detail menampilkan harga pembanding/normal yang dicoret bila tersedia serta badge status/promo sesuai data item.

**Perbaikan:**
Menampilkan harga coret hanya jika harga pembanding lebih tinggi dari harga kulakan aktif.

## US-21 Keranjang kulakan, pesan semua via WhatsApp

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-21. Tambahkan keranjang belanja yang bertahan antar halaman, bisa ubah jumlah/hapus item, hitung total akurat, dan kirim semua item ke WhatsApp.

**Hasil:**
Keranjang menyimpan item antar halaman, mendukung ubah jumlah dan hapus item, menghitung total akurat, serta menyusun pesan rekap ke WhatsApp.

**Perbaikan:**
Menyinkronkan pembaruan jumlah item agar total harga dan jumlah badge keranjang langsung berubah tanpa reload.

## US-22 Halaman Tentang Kulakno dan kontak koordinator

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-22. Buat halaman `/tentang` berisi profil Kulakno, alamat, jam buka, dan kontak CS, lalu tautkan dari navigasi atau footer.

**Hasil:**
Halaman `/tentang` menampilkan profil Kulakno, alur PO/DP/COD di luar aplikasi, alamat, jam operasional, dan kontak CS, serta tertaut di navigasi/footer.

**Perbaikan:**
Merapikan tata letak informasi kontak dan alur kulakan agar mudah dibaca di layar HP.

## US-23 Bagikan atau salin link item kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-23. Tambahkan tombol bagikan atau salin link produk di halaman detail dengan umpan balik seperti Link tersalin.

**Hasil:**
Tombol bagikan/salin link di halaman detail menyalin URL produk ke clipboard atau membuka share dialog dan menampilkan umpan balik "Link tersalin".

**Perbaikan:**
Menyediakan fallback penyalinan teks bila Web Share API tidak didukung di browser tertentu.

## US-24 Daftar belanja rutin (Favorit) tersimpan di browser

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-24. Tambahkan tombol favorit tersimpan di browser agar tetap ada setelah reload dan sediakan tampilan khusus produk favorit.

**Hasil:**
Tombol favorit menyimpan pilihan di browser (`localStorage`), bertahan setelah reload, dan memiliki tampilan khusus daftar favorit.

**Perbaikan:**
Menangani kasus penyimpanan browser yang kosong atau item favorit yang sudah dihapus dari katalog.

## US-25 Mode gelap

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-25. Tambahkan toggle mode terang dan gelap yang tersimpan setelah reload dengan teks tetap terbaca di kedua mode.

**Hasil:**
Toggle mode terang/gelap tersimpan di browser setelah reload dan menjaga kontras teks agar tetap terbaca di kedua mode.

**Perbaikan:**
Menyesuaikan warna border, kartu, dan teks pada elemen sekunder agar tidak pudar di mode gelap.

## US-26 Metadata SEO dan Open Graph

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-26. Implementasikan `generateMetadata` dinamis di halaman detail produk beserta Open Graph nama dan foto produk.

**Hasil:**
Halaman detail produk menghasilkan judul, deskripsi, dan Open Graph dinamis berdasarkan data produk dan fotonya.

**Perbaikan:**
Menyediakan metadata cadangan yang aman bila produk tidak ditemukan atau foto belum tersedia.

## US-27 sitemap.xml dan robots.txt

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-27. Buat `sitemap.xml` dinamis dari database produk dan `robots.txt` valid yang mengarah ke sitemap.

**Hasil:**
`sitemap.xml` mengambil daftar produk dari database dan `robots.txt` merujuk ke URL sitemap dengan format valid.

**Perbaikan:**
Mengatur revalidasi/dinamika rute sitemap agar produk baru ikut tercantum.

## US-28 Halaman 404 dan loading kustom

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-28. Buat halaman `not-found.jsx` kustom dengan link ke beranda dan loading/skeleton saat memuat data.

**Hasil:**
Halaman `not-found.jsx` kustom dengan tautan kembali ke beranda serta tampilan loading/skeleton saat memuat data telah tersedia.

**Perbaikan:**
Menyesuaikan skeleton agar menyerupai grid kartu katalog dan detail produk.

## US-29 Upload foto item ke Supabase Storage

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-29. Tambahkan upload file foto produk ke Supabase Storage lewat server (validasi tipe gambar dan ukuran maks + pesan error jelas) dan simpan URL-nya.

**Hasil:**
Form produk mendukung unggah file gambar ke Supabase Storage lewat server dengan validasi tipe dan ukuran file serta menyimpan URL publik/hasil unggah ke database.

**Perbaikan:**
Menolak file selain gambar atau yang melebihi batas ukuran dengan pesan error yang jelas sebelum mengunggah.

## US-30 Dashboard ringkasan admin Kulakno

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-30. Tampilkan ringkasan jumlah produk dan jumlah per kategori di `/admin` setelah login.

**Hasil:**
Halaman `/admin` menampilkan total item kulakan serta rincian jumlah per kategori dari database setelah login.

**Perbaikan:**
Menghitung ulang agregasi per kategori langsung dari data database agar selalu akurat.

## US-31 Kelola kategori kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-31. Buat fitur kelola kategori (tambah, ubah, hapus dengan penolakan/pesan jika masih dipakai produk), pakai di form produk, dan cek login di server.

**Hasil:**
Admin dapat menambah, mengubah, dan menghapus kategori dengan pencegahan/pesan bila kategori masih dipakai produk, terhubung ke form produk, dan terlindungi login di server.

**Perbaikan:**
Menambahkan pengecekan pemakaian kategori oleh produk sebelum proses hapus dijalankan.

## US-32 Aktif atau nonaktifkan item kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-32. Tambahkan toggle aktif/nonaktif produk di admin; produk nonaktif sembunyi dari katalog dan detail menampilkan tidak ditemukan, dengan cek login di server.

**Hasil:**
Admin dapat mengubah status aktif/nonaktif item; item nonaktif disembunyikan dari katalog publik dan halaman detailnya menampilkan tidak ditemukan dengan cek login di server.

**Perbaikan:**
Memastikan halaman detail juga menyaring item nonaktif agar tidak bisa diakses langsung lewat URL.

## US-33 Cari dan paginasi di list admin

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-33. Tambahkan pencarian query database dan paginasi di daftar `/admin` dengan keyword serta halaman tersimpan di URL.

**Hasil:**
Daftar produk di `/admin` mendukung pencarian berbasis query database dan paginasi yang menyimpan kata kunci serta nomor halaman di query URL.

**Perbaikan:**
Mereset nomor halaman ke halaman 1 setiap kali kata kunci pencarian baru dimasukkan.

## US-34 Validasi form admin di server

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-34. Validasi form admin di server (nama wajib, harga angka positif), tampilkan error per field, dan pertahankan isian saat gagal.

**Hasil:**
Server memvalidasi input form admin (nama wajib, harga angka positif), menampilkan pesan error per field, dan mempertahankan nilai yang sudah diisi pengguna saat validasi gagal.

**Perbaikan:**
Mengembalikan `formData`/nilai awal ke state form saat terjadi error validasi agar admin tidak perlu mengetik ulang.

## US-35 Ekspor data pemesan PO ke CSV

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-35. Buat tombol Ekspor CSV di admin yang mengunduh data orang/UMKM pemesan PO (bukan barang) dari server dengan aman dan cek login.

**Hasil:**
Tombol Ekspor CSV di admin mengunduh berkas CSV data orang/UMKM pemesan PO (bukan daftar barang) dari server dengan validasi sesi login admin.

**Perbaikan:**
Melakukan escaping tanda kutip/koma pada sel CSV dan memastikan kolom pemesan PO (**ID UMKM**, **nama UMKM**, **pesan apa**, **jumlah**, **supplier siapa**) terformat rapi.

## US-36 Terakhir dilihat

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-36. Simpan produk yang baru dibuka di browser dengan batas jumlah dan tampilkan bagian Terakhir dilihat di beranda saat tidak kosong.

**Hasil:**
Item yang dibuka tersimpan di browser dengan batas jumlah maksimal dan ditampilkan di bagian "Terakhir dilihat" pada beranda bila daftar tidak kosong.

**Perbaikan:**
Menghindari duplikasi item yang sama saat dibuka berulang dengan memindahkannya ke urutan teratas dan membatasi jumlah item.

## US-37 Bandingkan 2 item kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-37. Buat fitur pilih dan bandingkan 2 produk berdampingan (foto, kategori, harga, deskripsi), batasi maksimal 2 pilihan, dan tangani produk tidak ada.

**Hasil:**
Pengunjung dapat memilih hingga 2 item untuk dibandingkan berdampingan (foto, kategori, harga, deskripsi) dengan penanganan saat pilihan melebihi 2 atau item tidak ditemukan.

**Perbaikan:**
Menambahkan tombol hapus/ganti pilihan perbandingan agar pengunjung mudah menukar item yang dibandingkan.

## US-38 Ulasan dan rating kualitas barang

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-38. Tambahkan form ulasan (nama, rating 1-5, komentar) di halaman detail lewat Server Action bervalidasi + anti-spam dasar, lalu tampilkan daftar dan rata-rata rating.

**Hasil:**
Form ulasan di halaman detail menyimpan data lewat Server Action bervalidasi dan anti-spam dasar, serta menampilkan daftar ulasan dan rata-rata rating.

**Perbaikan:**
Memvalidasi rentang rating 1–5, panjang komentar, dan field honeypot/batas kiriman di server.

## US-39 Moderasi ulasan di admin

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-39. Buat moderasi ulasan di admin (sembunyikan/hapus dengan cek login server) agar ulasan tersembunyi tidak tampil dan tidak dihitung di rata-rata.

**Hasil:**
Halaman moderasi ulasan di admin memungkinkan penyembunyian atau penghapusan ulasan dengan cek login server, dan ulasan tersembunyi tidak tampil maupun dihitung di rata-rata publik.

**Perbaikan:**
Memfilter ulasan berstatus tersembunyi saat menghitung rata-rata rating dan merender daftar ulasan di halaman publik.

## US-40 Catat klik chat CS WhatsApp

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-40. Catat klik tombol WhatsApp (produk dan waktu) lewat Server Action/route handler tanpa menghambat buka WA dan tanpa data pribadi pengunjung.

**Hasil:**
Klik tombol WhatsApp mencatat item/topik dan waktu ke database lewat Server Action/route handler tanpa menghambat pembukaan WhatsApp dan tanpa menyimpan data pribadi pengunjung.

**Perbaikan:**
Menggunakan pengiriman non-blocking agar tautan WhatsApp tetap terbuka meskipun pencatatan log mengalami kendala jaringan.

## US-41 Item kulakan paling diminati di dashboard

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-41. Tampilkan 5 produk dengan klik pesan terbanyak di dashboard admin dari tabel log klik, atau pesan jelas jika masih kosong.

**Hasil:**
Dashboard admin menampilkan 5 item dengan jumlah klik pesan terbanyak dari tabel log klik atau pesan informatif bila belum ada data klik.

**Perbaikan:**
Mengagregasi jumlah klik per item dengan benar dan mengurutkannya dari tertinggi ke terendah.

## US-42 Banner gelombang PO / promo kulakan di beranda

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-42. Buat CRUD dan aktif/nonaktif banner promo di admin (cek login server) dan tampilkan banner aktif di beranda.

**Hasil:**
Admin dapat membuat, mengubah, menghapus, dan mengaktifkan/menonaktifkan banner dengan cek login server, serta menampilkan banner aktif di beranda.

**Perbaikan:**
Memastikan hanya banner aktif yang dirender di beranda dan tautan banner membuka halaman/tujuan yang valid.

## US-43 Pengaturan profil Kulakno dari admin

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-43. Buat pengaturan toko/CS di admin (nama, nomor WA, jam buka, alamat) tersimpan di DB dengan fallback `lib/toko.js`, tampil di header/footer/tentang, dan validasi WA + cek login server.

**Hasil:**
Pengaturan nama layanan, nomor WA CS, jam buka, dan alamat tersimpan di database dengan fallback ke `lib/toko.js`, tampil di header/footer/tentang, serta memvalidasi nomor WA dan sesi admin di server.

**Perbaikan:**
Menormalisasi format nomor WhatsApp (menghapus spasi/karakter non-digit) dan memvalidasi panjang nomor sebelum disimpan.

## US-44 Kelola akun admin Kulakno

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-44. Buat manajemen akun admin via Supabase Auth (tambah, lihat daftar, nonaktifkan/hapus admin lain selain diri sendiri) dengan validasi login di server.

**Hasil:**
Halaman manajemen admin memungkinkan penambahan admin baru lewat Supabase Auth, menampilkan daftar admin, serta menonaktifkan/menghapus admin lain (selain akun sendiri) dengan validasi di server.

**Perbaikan:**
Menambahkan pengamanan agar admin yang sedang login tidak dapat menonaktifkan atau menghapus akunnya sendiri.

## US-45 Log aktivitas admin

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-45. Catat log tambah, ubah, dan hapus produk (siapa, aksi, kapan) dan tampilkan 50 log terakhir di admin khusus yang sudah login.

**Hasil:**
Setiap aksi tambah, ubah, dan hapus produk mencatat pelaku, jenis aksi, dan waktu, lalu menampilkan 50 log terakhir pada halaman admin yang terproteksi login.

**Perbaikan:**
Membatasi hasil kueri maksimal 50 entri terbaru dan memblokir akses halaman/log bagi pengguna yang belum login.

## US-46 Impor item kulakan dari CSV

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-46. Buat impor produk massal dari CSV di admin (cek login server) dengan validasi per baris + nomor baris error, simpan baris valid, dan tampilkan ringkasan.

**Hasil:**
Admin dapat mengunggah file CSV untuk impor item kulakan dengan cek login server, validasi per baris beserta nomor baris error, penyimpanan baris valid, dan ringkasan hasil.

**Perbaikan:**
Melaporkan nomor baris yang gagal divalidasi secara spesifik sambil tetap memproses baris lain yang valid.

## US-47 Atur urutan tampil item kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-47. Tambahkan kolom urutan produk di database, tombol naik/turun urutan di admin, dan ikuti urutannya di katalog publik.

**Hasil:**
Item memiliki kolom urutan di database, dapat dinaikkan/diturunkan urutannya oleh admin, dan tampil sesuai urutan tersebut di katalog publik.

**Perbaikan:**
Menukar nilai urutan antar item terkait secara konsisten saat tombol naik atau turun ditekan.

## US-48 Varian kemasan atau harga bertingkat (tier grosir)

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-48. Buat tabel varian harga per ukuran di database, kelola varian per produk di admin, perbarui harga sesuai varian di detail, dan sertakan di pesan WA.

**Hasil:**
Tabel varian terhubung ke produk di database, dapat dikelola admin, memperbarui harga di halaman detail sesuai varian terpilih, dan menyertakannya pada pesan WhatsApp.

**Perbaikan:**
Menyinkronkan harga tampilan dan nominal pemesanan saat pengunjung mengganti pilihan varian kemasan/ukuran.

## US-49 Halaman per kategori

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-49. Buat halaman `/kategori/[slug]` dari database, tampilkan tidak ditemukan jika slug tidak ada, dan tautkan nama kategori ke halaman tersebut.

**Hasil:**
Halaman `/kategori/[slug]` menampilkan item sesuai kategori dari database, menampilkan tidak ditemukan jika slug tidak ada, dan label kategori tertaut ke halaman tersebut.

**Perbaikan:**
Menyesuaikan pencocokan slug kategori agar konsisten untuk huruf kecil dan tanda hubung.

## US-50 Asisten AI tanya jawab produk kulakan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-50. Tambahkan kotak tanya jawab AI di halaman detail produk lewat server (kunci aman, khusus data produk, batas panjang & rate limit dasar, plus penanganan error/timeout).

**Hasil:**
Kotak tanya jawab AI di halaman detail memanggil LLM lewat server dengan kunci API aman, membatasi jawaban hanya berdasarkan data item, membatasi panjang pertanyaan & laju kirim dasar, serta menangani error/timeout.

**Perbaikan:**
Menambahkan instruksi sistem ketat agar AI tidak mengarang informasi di luar spesifikasi item yang dibuka dan menampilkan pesan ramah saat timeout/limit.

## US-51 Daftar & login akun UMKM (mencegah PO palsu)

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-51. Buat alur daftar akun UMKM baru dan login akun UMKM yang sudah ada untuk mencegah PO palsu sebelum pemesanan slot.

**Hasil:**
Tersedia alur pendaftaran akun UMKM baru dan login akun UMKM yang sudah ada sebelum melakukan pemesanan slot PO guna mengurangi PO palsu.

**Perbaikan:**
Mengarahkan pengunjung yang belum login ke halaman daftar/login UMKM dan memvalidasi kelengkapan identitas UMKM.

## US-52 Pesan slot PO jika tersedia & simulasi pembayaran DP (contoh transfer / ala Midtrans)

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-52. Buat alur pesan slot PO saat slot tersedia dan arahkan ke halaman simulasi pembayaran DP (contoh transfer/merchant ala Midtrans) yang mengurangi slot otomatis saat sukses.

**Hasil:**
UMKM dapat memesan slot PO sesuai ketersediaan slot dan diarahkan ke halaman simulasi pembayaran DP (contoh transfer bank / status ala Midtrans) yang otomatis mengurangi sisa slot saat pembayaran sukses.

**Perbaikan:**
Menambahkan opsi selesaikan sukses atau batalkan/gagal pada simulasi DP serta mencegah pemesanan melebihi sisa slot yang tersedia.

## US-53 Pengurangan slot otomatis & surat/bill DP + keterangan saat pembayaran sukses

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-53. Terbitkan surat/bill DP beserta keterangan setelah pembayaran DP sukses, dan tegaskan pelunasan sisa dilakukan COD di luar aplikasi.

**Hasil:**
Setelah simulasi pembayaran DP sukses, sisa slot otomatis berkurang dan terbit surat/bill DP berisi **ID UMKM**, **nama UMKM**, **pesan apa**, **jumlah**, **supplier siapa**, rincian DP/sisa, serta keterangan pelunasan sisa via COD di luar aplikasi.

**Perbaikan:**
Menampilkan keterangan yang jelas dan mudah dicetak/diunduh bahwa pelunasan sisa tagihan dilakukan saat COD di luar aplikasi.

## US-54 Masuk ke daftar pesanan PO di admin & pelunasan sisa COD di luar aplikasi

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-54. Tampilkan daftar pesanan PO masuk di admin berisi ID UMKM, nama UMKM, pesan apa, jumlah, dan supplier siapa.

**Hasil:**
Halaman admin menampilkan daftar pesanan PO yang masuk dengan informasi **ID UMKM**, **nama UMKM**, **pesan apa**, **jumlah**, dan **supplier siapa**, beserta status DP dan catatan pelunasan sisa COD di luar aplikasi.

**Perbaikan:**
Memastikan pesanan baru langsung muncul di rekap admin setelah pembayaran DP berstatus sukses tanpa memproses pelunasan COD di dalam aplikasi.

## US-55 Tombol chat ke CS WhatsApp dengan template Nama, UMKM & Kebutuhan

**Prompt:**
Baca `user-stories.md` lalu kerjakan US-55. Sediakan akses/template chat CS WhatsApp yang jelas untuk kondisi barang/slot habis atau ingin pesan item lain di luar katalog.

**Hasil:**
Tombol chat CS WhatsApp dengan template **Nama**, **UMKM**, dan **Kebutuhan** (beserta inspirasi topik request barang, tanya status, dan bantuan lain) tersedia saat barang/slot habis atau saat ingin memesan item lain.

**Perbaikan:**
Memudahkan akses tombol CS pada kartu/halaman item yang habis maupun pada navigasi/bantuan agar tetap berfungsi di HP dan laptop.

## K-01 Rahasia & Environment Variables Aman

**Prompt:**
Baca `user-stories.md` lalu terapkan K-01. Pastikan secret key, service role key, dan API key hanya diakses di server serta tidak terekspos ke kode client/browser.

**Hasil:**
Kunci rahasia dan API key hanya dibaca di sisi server tanpa awalan publik ke browser.

**Perbaikan:**
Memastikan berkas `.env*` diabaikan Git dan tidak ada referensi kunci rahasia di komponen klien.

## K-02 Perlindungan Rute Admin

**Prompt:**
Baca `user-stories.md` lalu terapkan K-02. Lindungi seluruh rute `/admin` (kecuali `/admin/login`) agar memeriksa sesi di server dan mengalihkan pengguna yang belum login.

**Hasil:**
Akses langsung ke halaman `/admin` tanpa sesi login dialihkan ke `/admin/login` di sisi server.

**Perbaikan:**
Menambahkan pengecekan sesi konsisten pada layout/halaman `/admin` agar tidak sempat menampilkan data sebelum redirect.

## K-03 Otorisasi Mutasi Data di Server

**Prompt:**
Baca `user-stories.md` lalu terapkan K-03. Pastikan semua Server Action dan route handler yang mengubah data memverifikasi sesi/otorisasi di server sebelum menulis ke database.

**Hasil:**
Seluruh aksi tambah, ubah, hapus, impor, ekspor, dan pemrosesan data memeriksa sesi/otorisasi di server terlebih dahulu.

**Perbaikan:**
Menolak permintaan mutasi data tanpa sesi yang sah dengan respons error yang jelas.

## K-04 Row Level Security (RLS) Supabase Aktif

**Prompt:**
Baca `user-stories.md` lalu terapkan K-04. Aktifkan dan atur kebijakan RLS di Supabase agar akses publik terbatas pada data yang diizinkan dan mutasi langsung anonim ditolak.

**Hasil:**
Kebijakan RLS pada tabel database mengatur hak baca/tulis sesuai peran dan menolak modifikasi tidak sah.

**Perbaikan:**
Menyelaraskan kebijakan RLS dengan alur baca katalog publik dan akses terproteksi admin/UMKM.

## K-05 Validasi & Sanitasi Input di Server

**Prompt:**
Baca `user-stories.md` lalu kerapkan K-05. Validasi dan sanitasi seluruh input form, query, parameter, dan file di sisi server sebelum diproses.

**Hasil:**
Input pengguna dan admin divalidasi tipe, nilai, panjang, dan formatnya di sisi server sebelum disimpan.

**Perbaikan:**
Menangani input kosong, angka negatif/nol, dan parameter ID tidak valid dengan pesan error yang aman.

## K-06 Pencegahan XSS & Keamanan Rendering

**Prompt:**
Baca `user-stories.md` lalu terapkan K-06. Cegah XSS pada rendering teks, deskripsi, surat/bill DP, dan ulasan tanpa merender HTML mentah secara tidak aman.

**Hasil:**
Seluruh teks pengguna dan data dinamis dirender secara aman tanpa eksekusi HTML/script berbahaya.

**Perbaikan:**
Menghindari penyisipan HTML mentah yang tidak tersanitasi pada tampilan detail dan bill DP.

## K-07 Keamanan Unggah File (Storage)

**Prompt:**
Baca `user-stories.md` lalu terapkan K-07. Validasi MIME type gambar dan batas ukuran file unggahan serta proses unggah melalui jalur server yang terautentikasi.

**Hasil:**
Unggahan gambar memvalidasi format file dan batas ukuran serta menyimpannya lewat alur server yang terlindungi.

**Perbaikan:**
Menolak file di luar daftar ekstensi/MIME gambar yang diizinkan dengan pesan error yang jelas.

## K-08 Keamanan Integrasi AI (Gemini API)

**Prompt:**
Baca `user-stories.md` lalu terapkan K-08. Panggil Gemini API hanya dari server dengan batas panjang input, penanganan timeout/error, dan konteks khusus data produk Kulakno.

**Hasil:**
Integrasi AI berjalan di sisi server dengan pembatasan panjang prompt, konteks data item, dan penanganan error/timeout.

**Perbaikan:**
Menambahkan pembatasan instruksi agar AI tetap fokus pada data item dan tidak membocorkan informasi internal.

## K-09 Perlindungan Anti-Spam & Rate Limiting Dasar

**Prompt:**
Baca `user-stories.md` lalu terapkan K-09. Tambahkan validasi anti-spam dasar dan pembatasan laju kirim pada form publik serta fitur AI.

**Hasil:**
Form publik dan endpoint AI memiliki proteksi dasar terhadap spam dan pengiriman berulang berlebihan.

**Perbaikan:**
Menambahkan pengecekan batas kirim/honeypot dan mengembalikan pesan jelas saat batas tercapai.

## K-10 Integritas Transaksi & Kuota Slot PO

**Prompt:**
Baca `user-stories.md` lalu terapkan K-10. Pastikan pengurangan slot PO saat pembayaran DP sukses memeriksa sisa slot di server agar aman dari race condition atau slot minus.

**Hasil:**
Pengurangan slot PO memverifikasi ketersediaan kuota di sisi server sehingga sisa slot tetap konsisten dan tidak negatif.

**Perbaikan:**
Menolak atau membatalkan pemesanan bila sisa slot tidak mencukupi jumlah yang diminta.

## K-11 Konsistensi Status & Rekap Pesanan PO

**Prompt:**
Baca `user-stories.md` lalu terapkan K-11. Jaga konsistensi status DP, field pesanan PO (ID UMKM, nama UMKM, pesan apa, jumlah, supplier siapa), serta catatan pelunasan COD di luar aplikasi.

**Hasil:**
Data pesanan PO memuat **ID UMKM**, **nama UMKM**, **pesan apa**, **jumlah**, **supplier siapa**, status DP, dan catatan COD di luar aplikasi secara konsisten.

**Perbaikan:**
Menyelaraskan tampilan surat/bill DP, rekap admin, dan ekspor CSV agar tidak ada field inti yang terlewat.

## K-12 Tampilan Responsif & Aksesibilitas

**Prompt:**
Baca `user-stories.md` lalu terapkan K-12. Pastikan tata letak responsif di HP maupun laptop dengan tombol, form, dan navigasi yang jelas.

**Hasil:**
Halaman katalog, detail, simulasi DP/bill, dan panel admin tampil rapi dan dapat dioperasikan di layar HP maupun desktop.

**Perbaikan:**
Menyesuaikan grid, lebar tabel/kartu, dan ukuran tombol sentuh pada ukuran layar kecil.

## K-13 Stabilitas Build & Kesiapan Deploy

**Prompt:**
Baca `user-stories.md` lalu terapkan K-13. Pastikan aplikasi build tanpa error, tidak ada secret hardcode, dan konfigurasi environment berjalan lancar.

**Hasil:**
Proses build dan pengecekan tipe/lint berjalan bersih tanpa error penghalang serta siap dideploy.

**Perbaikan:**
Membersihkan variabel/log yang tidak terpakai dan memastikan seluruh variabel lingkungan terdokumentasi dengan benar.