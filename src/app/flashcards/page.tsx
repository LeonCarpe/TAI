'use client';

import React, { useState } from 'react';
import { Sparkles, RotateCw, ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';
import flashcardsData from '@/data/flashcards.json';

export default function FlashcardsPage() {
  const [cards, setCards] = useState(flashcardsData);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studiedCount, setStudiedCount] = useState(0);

  const currentCard = cards[currentIndex];

  const nextCard = () => {
    setIsFlipped(false);
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const prevCard = () => {
    setIsFlipped(false);
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(cards.length - 1);
    }
  };

  const shuffleCards = () => {
    setIsFlipped(false);
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setCurrentIndex(0);
  };

  const handleRating = () => {
    setStudiedCount(prev => prev + 1);
    nextCard();
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-black/[0.06] pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1c1c1e] tracking-tight flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-[#007aff]" />
            Flashcards de Repaso
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Tarjetas de memoria para repasar plazos legales, comandos y puertos de red.
          </p>
        </div>

        <button
          onClick={shuffleCards}
          className="p-2.5 rounded-xl bg-white border border-black/[0.08] text-zinc-600 hover:text-black shadow-sm"
          title="Mezclar tarjetas"
        >
          <Shuffle className="w-5 h-5" />
        </button>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between text-xs text-zinc-500 font-semibold">
        <span>Tarjeta {currentIndex + 1} de {cards.length}</span>
        <span className="px-3 py-1 rounded-full bg-[#007aff]/10 text-[#007aff] font-bold">
          {currentCard.category}
        </span>
      </div>

      {/* 3D Flip Card */}
      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full min-h-[300px] cursor-pointer perspective-1000"
      >
        <div className={`relative w-full min-h-[300px] rounded-3xl transition-transform duration-500 transform-style-3d ${
          isFlipped ? 'rotate-y-180' : ''
        }`}>
          {/* Front Face */}
          <div className="absolute inset-0 bg-white p-8 rounded-3xl border border-black/[0.08] flex flex-col justify-between backface-hidden shadow-lg">
            <div className="text-xs text-[#007aff] font-bold uppercase tracking-wider">Pregunta / Concepto</div>
            <div className="text-xl md:text-2xl font-bold text-[#1c1c1e] text-center py-8 leading-relaxed">
              {currentCard.front}
            </div>
            <div className="text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
              <RotateCw className="w-4 h-4 text-[#007aff]" />
              <span>Haz clic o pulsa para girar</span>
            </div>
          </div>

          {/* Back Face */}
          <div className="absolute inset-0 bg-[#f2f2f7] p-8 rounded-3xl border border-[#007aff]/30 flex flex-col justify-between backface-hidden rotate-y-180 shadow-lg">
            <div className="text-xs text-[#007aff] font-bold uppercase tracking-wider">Respuesta / Explicación</div>
            <div className="text-base md:text-lg font-semibold text-[#1c1c1e] text-center py-6 leading-relaxed whitespace-pre-line">
              {currentCard.back}
            </div>
            <div className="text-center text-xs text-zinc-500 font-semibold">
              ¿Cómo lo has recordado?
            </div>
          </div>
        </div>
      </div>

      {/* Assessment Controls */}
      {isFlipped && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={handleRating}
            className="flex-1 py-3 rounded-2xl bg-[#ff3b30]/10 border border-[#ff3b30]/30 text-[#ff3b30] text-xs font-bold hover:bg-[#ff3b30]/20 transition-all"
          >
            Difícil (Repetir)
          </button>
          <button
            onClick={handleRating}
            className="flex-1 py-3 rounded-2xl bg-[#ff9500]/10 border border-[#ff9500]/30 text-[#ff9500] text-xs font-bold hover:bg-[#ff9500]/20 transition-all"
          >
            Duda (Normal)
          </button>
          <button
            onClick={handleRating}
            className="flex-1 py-3 rounded-2xl bg-[#34c759]/10 border border-[#34c759]/30 text-[#34c759] text-xs font-bold hover:bg-[#34c759]/20 transition-all"
          >
            Fácil (Dominado)
          </button>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-4">
        <button
          onClick={prevCard}
          className="px-4 py-2.5 rounded-xl bg-white border border-black/[0.08] text-zinc-700 text-xs font-semibold flex items-center gap-2 shadow-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Anterior
        </button>

        <button
          onClick={nextCard}
          className="px-4 py-2.5 rounded-xl bg-[#007aff] hover:bg-[#0062cc] text-white text-xs font-semibold flex items-center gap-2 shadow-sm"
        >
          Siguiente <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
