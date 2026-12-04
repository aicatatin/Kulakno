import type { MetadataRoute } from 'next';
import { getKategoriList, getSemuaProdukSitemap } from '@/lib/data';

export const dynamic = 'force-dynamic';

function getBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    'http://localhost:3000'
  ).replace(/\/+$/, '');
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();
  const [produkList, kategoriList] = await Promise.all([
    getSemuaProdukSitemap(),
    getKategoriList(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/tentang`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const kategoriRoutes: MetadataRoute.Sitemap = kategoriList.map((k) => ({
    url: `${baseUrl}/kategori/${k.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const produkRoutes: MetadataRoute.Sitemap = produkList.map((p) => ({
    url: `${baseUrl}/produk/${p.id}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  return [...staticRoutes, ...kategoriRoutes, ...produkRoutes];
}
