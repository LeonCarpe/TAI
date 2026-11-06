'use client';

import { useState } from 'react';
import { Star, Send, ChevronLeft } from 'lucide-react';

export default function ReviewWidget() {
  const [cardOpen, setCardOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment }),
      });

      if (!response.ok) throw new Error('Submit failed');

      setSuccess(true);
      setRating(5);
      setComment('');
      setTimeout(() => {
        setSuccess(false);
        setModalOpen(false);
        setCardOpen(false);
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Card + Handle wrapper */}
      <div
        className={`fixed bottom-0 right-0 z-40 flex items-end h-screen pointer-events-none`}
      >
        <div
          className={`flex items-end h-full pointer-events-auto transition-all duration-300 ease-out ${
            cardOpen ? 'translate-x-0' : 'translate-x-[calc(100%-16px)]'
          }`}
          onMouseEnter={() => setCardOpen(true)}
          onMouseLeave={() => {
            if (!modalOpen) setCardOpen(false);
          }}
        >
          {/* Card */}
          <div className="bg-white shadow-2xl w-80 border border-black/[0.08] flex flex-col items-center justify-center p-6 gap-4">
            <h3 className="font-bold text-[#1c1c1e] text-center">Dejar una reseña</h3>
            <button
              onClick={() => setModalOpen(true)}
              className="bg-[#007aff] hover:bg-[#0062cc] text-white px-6 py-2 rounded-lg font-semibold transition-all"
            >
              Reseña
            </button>
          </div>

          {/* Handle - 16px wide */}
          <div className="bg-[#007aff] hover:bg-[#0062cc] w-4 h-full shadow-lg flex items-center justify-center cursor-pointer transition-all">
            <div className="w-0.5 h-12 bg-white/30 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Modal - overlay + form */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl p-8 w-96 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold text-[#1c1c1e] mb-6">Tu opinión nos importa</h2>

            {success ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">✅</div>
                <p className="text-sm text-zinc-600">¡Gracias por tu reseña!</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="text-sm font-semibold text-zinc-700 block mb-3">
                    Calificación
                  </label>
                  <div className="flex gap-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="transition-transform hover:scale-125"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating
                              ? 'fill-[#007aff] text-[#007aff]'
                              : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-zinc-700 block mb-3">
                    Comentario (opcional)
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Cuéntanos qué te parece..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#007aff] resize-none"
                    rows="4"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full py-3 rounded-lg text-white font-semibold flex items-center justify-center gap-2 transition-all ${
                    loading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-[#007aff] hover:bg-[#0062cc]'
                  }`}
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'Enviando...' : 'Enviar'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
