'use client';

import { useState } from 'react';
import { Star, Send, ChevronRight } from 'lucide-react';

export default function ReviewWidget() {
  const [open, setOpen] = useState(false);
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
        setOpen(false);
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed bottom-[7%] right-0 z-40 pointer-events-none"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="pointer-events-auto">
        <div
          className={`bg-white rounded-l-2xl shadow-2xl border border-black/[0.08] transition-all duration-300 overflow-hidden ${
            open ? 'w-96 p-6' : 'w-48 p-4'
          }`}
        >
          {!open && (
            <div className="flex flex-col items-center justify-center gap-3">
              <h3 className="font-bold text-[#1c1c1e] text-center text-sm">Dejar una reseña</h3>
              <button className="bg-[#007aff] hover:bg-[#0062cc] text-white px-4 py-1.5 rounded-lg font-semibold text-xs transition-all">
                Reseña
              </button>
            </div>
          )}

          {open && (
            <div>
              <h3 className="font-bold text-[#1c1c1e] mb-4 text-lg">Tu opinión nos importa</h3>

              {success ? (
                <div className="text-center py-6">
                  <div className="text-4xl mb-2">✅</div>
                  <p className="text-sm text-zinc-600">¡Gracias por tu reseña!</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-zinc-700 block mb-2">
                      Calificación
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 ${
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
                    <label className="text-xs font-semibold text-zinc-700 block mb-2">
                      Comentario (opcional)
                    </label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Cuéntanos qué te parece..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#007aff] resize-none"
                      rows="3"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-2 rounded-lg text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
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
          )}
        </div>
      </div>
    </div>
  );
}
