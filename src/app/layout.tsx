import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import './globals.css';

export const metadata: Metadata = {
  title: 'TAI Oposicion - Plataforma de Estudio Oposición TAI AGE 2026',
  description: 'Plataforma interactiva de estudio, simuladores de examen, temario completo y tarjetas de repaso para el cuerpo de Técnicos Auxiliares de Informática de la Administración del Estado.',
  keywords: ['TAI', 'Oposición TAI', 'AGE', 'Técnico Auxiliar de Informática', 'Test TAI', 'Temario TAI', 'Oposiciones Informática'],
  manifest: '/manifest.json',
  openGraph: {
    title: 'TAI Oposición - Preparación AGE 2026',
    description: 'La mejor plataforma para preparar tu oposición a Técnico Auxiliar de Informática del Estado. Test, temario y simulacros.',
    url: 'https://www.taioposicion.com',
    siteName: 'TAI Oposición',
    images: [
      {
        url: '/icons/icon-512x512.png',
        width: 512,
        height: 512,
        alt: 'TAI Oposición Logo',
      }
    ],
    locale: 'es_ES',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'TAI Oposición - Preparación AGE',
    description: 'Plataforma de preparación para las oposiciones TAI.',
    images: ['/icons/icon-512x512.png'],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'TAI Oposicion',
  },
};

export const viewport: Viewport = {
  themeColor: '#f2f2f7',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="light">
      <body className="bg-[#f2f2f7] text-[#1c1c1e] antialiased min-h-screen flex flex-col selection:bg-[#007aff] selection:text-white md:pb-0 pb-16">
        <Navbar />

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6">
          {children}
        </main>

        <footer className="border-t border-black/[0.06] bg-white py-6 px-4 text-center text-xs text-zinc-500 mb-16 md:mb-0">
          <p>© 2026 TAI Oposicion. Diseñado para la oposición a Técnico Auxiliar de Informática de la AGE.</p>
        </footer>
        
        <BottomNav />
        <Analytics />
      </body>
    </html>
  );
}
