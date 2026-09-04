import type { Metadata, Viewport } from 'next';
import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'TAI Ops Studio - Plataforma de Estudio Oposición TAI AGE 2026',
  description: 'Plataforma interactiva de estudio, simuladores de examen, temario completo y tarjetas de repaso para el cuerpo de Técnicos Auxiliares de Informática de la Administración del Estado.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'TAI Ops Studio',
  },
};

export const viewport: Viewport = {
  themeColor: '#0b0f19',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark">
      <body className="bg-[#0b0f19] text-slate-100 antialiased min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white">
        {/* Ambient Glow Effects */}
        <div className="fixed top-0 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-10" />

        <Navbar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6">
          {children}
        </main>

        <footer className="border-t border-slate-800/80 py-6 px-4 text-center text-xs text-slate-500">
          <p>© 2026 TAI Ops Studio. Diseñado para superar la oposición a Técnico Auxiliar de Informática de la AGE.</p>
        </footer>
      </body>
    </html>
  );
}
