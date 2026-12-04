import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getAdminPesananPoList } from '@/lib/data';
import { escapeCsvCell } from '@/lib/validators';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { error: 'Unauthorized. Login admin diperlukan untuk ekspor CSV.' },
      { status: 401 }
    );
  }

  const pesananList = await getAdminPesananPoList();

  const headers = [
    'Kode Invoice',
    'ID UMKM',
    'Nama UMKM',
    'Pesan Apa',
    'Jumlah',
    'Supplier Siapa',
    'Status DP',
    'Nominal DP (Rp)',
    'Sisa Tagihan COD (Rp)',
    'Keterangan COD',
    'Waktu Pesan',
  ];

  const rows = pesananList.map((p) =>
    [
      p.kode_invoice,
      p.kode_umkm,
      p.nama_umkm,
      p.pesan_apa,
      p.jumlah,
      p.supplier_siapa,
      p.status_dp,
      p.nominal_dp,
      p.sisa_cod,
      p.keterangan_cod,
      p.paid_at || p.created_at,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const filename = `kulakno-pemesan-po-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
