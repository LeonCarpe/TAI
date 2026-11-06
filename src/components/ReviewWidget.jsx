'use client';

import { useState } from 'react';
import { Star, X, Send, ChevronLeft } from 'lucide-react';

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
      }, 2000);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-0 right-0 z-40 flex items-end h-screen pointer-events-none">
      {/* Card + Handle wrapper - translates to show/hide card while keeping handle visible */}
      <div
        className={`flex items-end h-full pointer-events-auto transition-all duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-[calc(100%-48px)]'
        }`}
      >
        {/* Card */}
        <div className="bg-white rounded-l-xl shadow-2xl p-6 w-80 border border-black/[0.08]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-[#1c1c1e]">Tu opinión nos importa</h3>
            <button
              onClick={() => setOpen(false)}
              className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4 text-zinc-500" />
            </button>
          </div>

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

        {/* Handle/Tirador - always visible */}
        <button
          onClick={() => setOpen(!open)}
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
          className="bg-[#007aff] hover:bg-[#0062cc] text-white p-3 rounded-l-lg shadow-lg transition-all duration-200 flex items-center justify-center cursor-pointer flex-shrink-0"
          aria-label="¡Déjanos una reseña!"
          aria-expanded={open}
        >
          <ChevronLeft
            className={`w-5 h-5 transition-transform ${
              open ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>
    </div>
  );
}
