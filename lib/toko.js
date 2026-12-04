/**
 * Konfigurasi bawaan layanan & CS Kulakno (cadangan jika tabel `pengaturan` belum tersedia).
 * Dipakai oleh US-03, US-21, US-43, dan US-55.
 */

export const TOKO_DEFAULT = {
  namaToko: 'Kulakno',
  nomorWa: '6281234567890',
  jamBuka: 'Senin - Sabtu, 08.00 - 17.00 WIB',
  alamat: 'Gudang Kolektif Kulakno, Jl. Pasar Induk UMKM No. 18, Surabaya',
  deskripsiSingkat:
    'Platform kulakan kolektif (buying group) khusus UMKM untuk menggabungkan slot PO langsung ke supplier terverifikasi dengan sistem DP ringan dan pelunasan COD di titik ambil.',
};

export const TOPIK_WA_INSPIRASI = [
  {
    id: 'request_barang',
    label: 'Request barang baru',
    template:
      'Request barang — saya ingin mengajukan pengadaan [Nama Barang / Kemasan / Perkiraan Jumlah] untuk kebutuhan usaha kami.',
  },
  {
    id: 'tanya_status',
    label: 'Tanya status PO / slot',
    template:
      'Tanya status — mohon info status PO/slot/jadwal pengambilan untuk [Nama Item / Kode Pesanan] (atau info saat item sedang habis/penuh).',
  },
  {
    id: 'kendala_lain',
    label: 'Kendala DP / bantuan lain',
    template:
      'Bantuan / kendala lainnya — [Jelaskan kendala pembayaran DP, perubahan data, atau pertanyaan lain].',
  },
];

export function formatRupiah(nilai) {
  const angka = Number(nilai);
  if (!Number.isFinite(angka)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka);
}

export function normalisasiNomorWa(nomor) {
  let digits = String(nomor || '').replace(/\D/g, '');
  if (!digits) return TOKO_DEFAULT.nomorWa;
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  return digits;
}

export function buatUrlWhatsApp(nomorWa, pesan) {
  const nomor = normalisasiNomorWa(nomorWa || TOKO_DEFAULT.nomorWa);
  const encoded = encodeURIComponent(pesan);
  return `https://wa.me/${nomor}?text=${encoded}`;
}

export function buatTemplateCsWa({
  nama = '[Isi Nama Anda]',
  umkm = '[Isi Nama UMKM / Usaha Anda]',
  kebutuhan = '',
  produkNama = '',
  produkHarga = null,
  varianNama = '',
  jumlah = 1,
} = {}) {
  const barisProduk = produkNama
    ? `\n- Item Terkait: ${produkNama}${varianNama ? ` (${varianNama})` : ''} · ${jumlah} slot${
        produkHarga ? ` (${formatRupiah(produkHarga * jumlah)})` : ''
      }`
    : '';

  const teksKebutuhan =
    kebutuhan ||
    (produkNama
      ? `Tanya status / pesan item ${produkNama} (${jumlah} slot)`
      : 'Request barang / Tanya status PO / Bantuan lainnya');

  return [
    'Halo CS Kulakno, saya ingin menghubungi CS:',
    `- Nama: ${nama}`,
    `- UMKM: ${umkm}`,
    `- Kebutuhan: ${teksKebutuhan}${barisProduk}`,
  ].join('\n');
}
