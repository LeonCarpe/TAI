import { Suspense } from 'react';
import DonateWidget from '@/components/DonateWidget';

export const metadata = {
  title: 'Donar - TAI Oposición',
  description: 'Apoya nuestro proyecto con una donación. Ayúdanos a mantener la plataforma gratuita.',
};

export default function DonatePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f2f2f7] to-white py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-[#1c1c1e] mb-4">Apóyanos</h1>
          <p className="text-lg text-zinc-600">
            TAI Oposición es completamente gratuito. Si esta plataforma te ha sido útil, considera hacer una donación para ayudarnos a mantenerla y mejorarla.
          </p>
        </div>

        <Suspense fallback={<div className="h-96 bg-gray-100 rounded-lg animate-pulse" />}>
          <DonateWidget />
        </Suspense>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-3xl mb-2">🎓</div>
            <h3 className="font-bold text-[#1c1c1e] mb-2">Educación Gratuita</h3>
            <p className="text-sm text-zinc-600">Mantenemos el contenido accesible para todos sin barreras económicas.</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-3xl mb-2">🚀</div>
            <h3 className="font-bold text-[#1c1c1e] mb-2">Mejoras Continuas</h3>
            <p className="text-sm text-zinc-600">Tu donación nos ayuda a añadir nuevas funcionalidades y contenido.</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-3xl mb-2">❤️</div>
            <h3 className="font-bold text-[#1c1c1e] mb-2">Comunidad</h3>
            <p className="text-sm text-zinc-600">Formamos parte de una comunidad comprometida con la educación.</p>
          </div>
        </div>

        <div className="mt-12 bg-blue-50 border border-[#007aff]/20 rounded-lg p-8">
          <h2 className="text-xl font-bold text-[#1c1c1e] mb-4">Preguntas Frecuentes</h2>
          <div className="space-y-4 text-sm text-zinc-700">
            <div>
              <p className="font-semibold text-[#1c1c1e]">¿Mi donación es segura?</p>
              <p>Utilizamos Stripe, un procesador de pagos de confianza mundial. Tus datos están completamente protegidos.</p>
            </div>
            <div>
              <p className="font-semibold text-[#1c1c1e]">¿Puedo donar sin crear cuenta?</p>
              <p>Sí, puedes donar como usuario anónimo sin necesidad de crear una cuenta.</p>
            </div>
            <div>
              <p className="font-semibold text-[#1c1c1e]">¿Es deducible de impuestos?</p>
              <p>Contacta con nosotros para más información sobre deducibilidad fiscal.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
