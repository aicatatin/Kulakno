import type { Metadata, Viewport } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { getPengaturanToko } from '@/lib/data';
import { getUmkmSession } from '@/lib/auth';
import { KulaknoProvider } from '@/components/KulaknoContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { OfflineIndicator, PwaRegistrar } from '@/components/PwaControls';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Kulakno — Katalog Buying Group UMKM',
  description:
    'Platform katalog pre-order kulakan kolektif untuk UMKM dengan manajemen slot PO, simulasi DP, tagihan COD, dan panel admin terintegrasi.',
  openGraph: {
    title: 'Kulakno — Katalog Buying Group UMKM',
    description:
      'Platform katalog pre-order kulakan kolektif untuk UMKM dengan manajemen slot PO, simulasi DP, dan pelunasan COD.',
    type: 'website',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Kulakno',
  },
  icons: {
    icon: '/icons/icon.svg',
    apple: '/icons/apple-touch-icon.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [pengaturan, umkmSession] = await Promise.all([
    getPengaturanToko(),
    getUmkmSession(),
  ]);

  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${jakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        <KulaknoProvider>
          <PwaRegistrar />
          <div className="flex min-h-screen flex-col">
            <Navbar
              namaToko={pengaturan.namaToko}
              umkmNama={umkmSession?.nama_umkm ?? null}
            />
            <main className="flex-1">{children}</main>
            <Footer pengaturan={pengaturan} />
          </div>
          <CartDrawer nomorWa={pengaturan.nomorWa} />
          <OfflineIndicator />
        </KulaknoProvider>
      </body>
    </html>
  );
}
