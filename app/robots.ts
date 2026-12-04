import type { MetadataRoute } from 'next';

function getBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    'http://localhost:3000'
  ).replace(/\/+$/, '');
}

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getBaseUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/produk/', '/kategori/', '/tentang'],
        disallow: ['/admin', '/api/', '/umkm/', '/pesanan/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
