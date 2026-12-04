import React from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit,
  Eye,
  EyeOff,
  Plus,
  Search,
} from 'lucide-react';
import {
  getAdminDashboardStats,
  getAdminPesananPoList,
  getAdminProdukList,
} from '@/lib/data';
import { formatRupiah } from '@/lib/toko';
import {
  geserUrutanProdukAction,
  toggleAktifProdukAction,
} from '@/app/admin/(protected)/actions';
import { AdminDeleteButton } from '@/components/AdminDeleteButton';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const resolved = await searchParams;
  const q = resolved.q ?? '';
  const parsedPage = Number(resolved.page ?? '1');
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [stats, produkPage, pesananList] = await Promise.all([
    getAdminDashboardStats(),
    getAdminProdukList({ q, page, pageSize: 10 }),
    getAdminPesananPoList(),
  ]);

  const recentPesanan = pesananList.slice(0, 6);

  const buildPageUrl = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (targetPage > 1) params.set('page', String(targetPage));
    const qs = params.toString();
    return qs ? `/admin?${qs}` : '/admin';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Dashboard & Katalog Kulakan
          </h1>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Kelola item negosiasi supplier, pantau kuota slot PO, serta rekap pemesan UMKM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/admin/ekspor-pesanan"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" />
            Ekspor CSV Pemesan PO
          </a>
          <Link
            href="/admin/produk/baru"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Produk Kulakan
          </Link>
        </div>
      </div>

      {/* Ringkasan KPI Admin (US-30) */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Item Katalog</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {stats.totalProduk}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Item Aktif Publik</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
            {stats.produkAktif}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total Sisa Slot PO</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {stats.totalSlotTersedia}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">Pesanan DP Sukses</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {stats.totalPesananSukses}
          </p>
        </div>
      </section>

      {/* Ringkasan per Kategori (US-30) & Top 5 Klik WA (US-41) */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
            Sebaran Item per Kategori
          </h2>
          {stats.perKategori.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Belum ada data item di katalog.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {stats.perKategori.map((k) => (
                <li key={k.kategori} className="flex justify-between py-2">
                  <span className="text-slate-700 dark:text-slate-300">{k.kategori}</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {k.jumlah} item
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-50">
            5 Item Paling Diminati (Klik Chat WA)
          </h2>
          {stats.topKlikWa.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Belum ada catatan klik tombol WhatsApp dari pengunjung.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
              {stats.topKlikWa.map((item) => (
                <li key={item.produkNama} className="flex justify-between py-2">
                  <span className="truncate pr-3 text-slate-700 dark:text-slate-300">
                    {item.produkNama}
                  </span>
                  <span className="font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                    {item.jumlahKlik} klik
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Daftar Produk Kulakan + Pencarian & Paginasi URL (US-07, US-32, US-33, US-47) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
            Daftar Item Kulakan ({produkPage.total})
          </h2>

          <form method="GET" action="/admin" className="relative flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Cari item atau supplier..."
                className="rounded-lg border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-emerald-600 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-emerald-600"
            >
              Cari
            </button>
          </form>
        </div>

        <div className="mt-4 overflow-x-auto">
          {produkPage.items.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              {q
                ? `Tidak ada item yang cocok dengan pencarian "${q}".`
                : 'Belum ada item kulakan di database. Klik "Tambah Produk Kulakan" atau impor CSV.'}
            </p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 pr-3 font-semibold">Urutan</th>
                  <th className="py-2.5 pr-3 font-semibold">Item & Supplier</th>
                  <th className="py-2.5 pr-3 font-semibold">Kategori</th>
                  <th className="py-2.5 pr-3 font-semibold text-right">Harga</th>
                  <th className="py-2.5 pr-3 font-semibold text-right">Sisa Slot</th>
                  <th className="py-2.5 pr-3 font-semibold">Status</th>
                  <th className="py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {produkPage.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1">
                        <form action={geserUrutanProdukAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="arah" value="naik" />
                          <button
                            type="submit"
                            title="Naikkan urutan"
                            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                        </form>
                        <form action={geserUrutanProdukAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="arah" value="turun" />
                          <button
                            type="submit"
                            title="Turunkan urutan"
                            className="rounded border border-slate-200 p-1 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </form>
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.nama}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.supplier_nama}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-slate-600 dark:text-slate-300">
                      {item.kategori}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatRupiah(item.harga)}
                    </td>
                    <td className="py-3 pr-3 text-right font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                      {item.stok_slot}
                    </td>
                    <td className="py-3 pr-3">
                      <form action={toggleAktifProdukAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input
                          type="hidden"
                          name="next_aktif"
                          value={item.aktif ? 'false' : 'true'}
                        />
                        <button
                          type="submit"
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${
                            item.aktif
                              ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {item.aktif ? (
                            <>
                              <Eye className="h-3 w-3" />
                              Aktif
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" />
                              Nonaktif
                            </>
                          )}
                        </button>
                      </form>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/admin/produk/${item.id}/ubah`}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          Ubah
                        </Link>
                        <AdminDeleteButton id={item.id} nama={item.nama} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {produkPage.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
            <span className="tabular-nums text-slate-500 dark:text-slate-400">
              Halaman {produkPage.page} dari {produkPage.totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Link
                href={buildPageUrl(Math.max(1, produkPage.page - 1))}
                aria-disabled={produkPage.page <= 1}
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 ${
                  produkPage.page <= 1
                    ? 'pointer-events-none border-slate-200 text-slate-400 dark:border-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Sebelumnya
              </Link>
              <Link
                href={buildPageUrl(Math.min(produkPage.totalPages, produkPage.page + 1))}
                aria-disabled={produkPage.page >= produkPage.totalPages}
                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1 ${
                  produkPage.page >= produkPage.totalPages
                    ? 'pointer-events-none border-slate-200 text-slate-400 dark:border-slate-800'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                }`}
              >
                Berikutnya
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* Rekap Singkat Pesanan PO Masuk di Dashboard (US-54) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-50">
              Pesanan PO Masuk Terbaru
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Pelunasan sisa tagihan diselesaikan secara COD di luar aplikasi.
            </p>
          </div>
          <Link
            href="/admin/pesanan"
            className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Lihat Semua Pesanan →
          </Link>
        </div>

        {recentPesanan.length === 0 ? (
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Belum ada pesanan PO masuk dari UMKM.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="py-2 pr-3 font-semibold">ID UMKM</th>
                  <th className="py-2 pr-3 font-semibold">Nama UMKM</th>
                  <th className="py-2 pr-3 font-semibold">Pesan Apa</th>
                  <th className="py-2 pr-3 font-semibold text-right">Jumlah</th>
                  <th className="py-2 pr-3 font-semibold">Supplier Siapa</th>
                  <th className="py-2 font-semibold">Status DP & COD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentPesanan.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {p.kode_umkm}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200">
                      {p.nama_umkm}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                      {p.pesan_apa}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {p.jumlah} slot
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-400">
                      {p.supplier_siapa}
                    </td>
                    <td className="py-2.5">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {p.status_dp}
                      </span>{' '}
                      <span className="text-slate-500 dark:text-slate-400">
                        (Sisa COD {formatRupiah(p.sisa_cod)} di luar app)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
