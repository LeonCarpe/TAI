'use client';

import React, { useState, useEffect } from 'react';
import { Sparkles, RotateCw, CheckCircle, Brain } from 'lucide-react';
import flashcardsData from '@/data/flashcards.json';

// Definición SM-2 Progress
interface SM2Progress {
  interval: number;
  repetitions: number;
  easeFactor: number;
  nextReviewDate: string; // ISO string
}

export default function FlashcardsPage() {
  const [dueCards, setDueCards] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [stats, setStats] = useState({ new: 0, review: 0, done: 0 });

  useEffect(() => {
    // Cargar progreso SM-2 de LocalStorage
    const savedProgress = localStorage.getItem('tai_flashcards_progress');
    const progressMap: Record<string, SM2Progress> = savedProgress ? JSON.parse(savedProgress) : {};

    const today = new Date().toISOString().split('T')[0];

    const cardsToStudy = [];
    let newCount = 0;
    let reviewCount = 0;
    let doneCount = 0;

    for (const card of flashcardsData) {
      const p = progressMap[card.id];
      if (!p) {
        // Tarjeta nueva
        cardsToStudy.push({ ...card, progress: null });
        newCount++;
      } else {
        // Tarjeta en repaso
        const reviewDate = p.nextReviewDate.split('T')[0];
        if (reviewDate <= today) {
          cardsToStudy.push({ ...card, progress: p });
          reviewCount++;
        } else {
          doneCount++;
        }
      }
    }

    // Mezclar las tarjetas para la sesión
    const shuffled = cardsToStudy.sort(() => Math.random() - 0.5);
    
    setDueCards(shuffled);
    setStats({ new: newCount, review: reviewCount, done: doneCount });
    setIsLoaded(true);
  }, []);

  const calculateSM2 = (quality: number, prev: SM2Progress | null): SM2Progress => {
    let interval = prev ? prev.interval : 0;
    let repetitions = prev ? prev.repetitions : 0;
    let easeFactor = prev ? prev.easeFactor : 2.5;

    if (quality >= 3) {
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions++;
    } else {
      repetitions = 0;
      interval = 1;
    }

    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);

    return {
      interval,
      repetitions,
      easeFactor,
      nextReviewDate: nextDate.toISOString()
    };
  };

  const handleRating = (quality: number) => {
    const currentCard = dueCards[currentIndex];
    const newProgress = calculateSM2(quality, currentCard.progress);

    // Guardar en localstorage
    const savedProgress = localStorage.getItem('tai_flashcards_progress');
    const progressMap: Record<string, SM2Progress> = savedProgress ? JSON.parse(savedProgress) : {};
    
    progressMap[currentCard.id] = newProgress;
    localStorage.setItem('tai_flashcards_progress', JSON.stringify(progressMap));

    // Actualizar estados
    setIsFlipped(false);
    
    if (quality < 3) {
      // Si fue difícil, la metemos al final de la cola para repetirla hoy
      setDueCards(prev => [...prev, { ...currentCard, progress: newProgress }]);
    }
    
    setStats(prev => ({
      ...prev,
      done: prev.done + 1,
      new: currentCard.progress ? prev.new : Math.max(0, prev.new - 1),
      review: currentCard.progress ? Math.max(0, prev.review - 1) : prev.review
    }));
    
    setCurrentIndex(prev => prev + 1);
  };

  if (!isLoaded) {
    return <div className="text-center py-20 text-zinc-500">Cargando mazo de estudio...</div>;
  }

  const isComplete = currentIndex >= dueCards.length;

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-8">
      {/* Header & Stats */}
      <div className="system-card p-6 rounded-3xl">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-extrabold text-[#1c1c1e] flex items-center gap-2">
            <Brain className="w-6 h-6 text-[#007aff]" />
            Repaso Espaciado (SM-2)
          </h1>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600">
            <span>Nuevas: {stats.new}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-50 text-orange-600">
            <span>Repaso: {stats.review}</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 text-green-600">
            <span>Completadas: {stats.done}</span>
          </div>
        </div>
      </div>

      {isComplete ? (
        <div className="system-card p-12 rounded-3xl text-center space-y-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-[#1c1c1e]">¡Todo al día!</h2>
          <p className="text-zinc-500">Has repasado todas las tarjetas programadas para hoy. Vuelve mañana para continuar consolidando tu memoria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Card Meta */}
          <div className="flex justify-between items-center px-2 text-xs font-bold text-zinc-400">
            <span>Tarjeta {currentIndex + 1} de {dueCards.length}</span>
            <span className="text-[#007aff]">{dueCards[currentIndex].category}</span>
          </div>

          {/* 3D Flip Card */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[350px] cursor-pointer perspective-1000"
          >
            <div className={`relative w-full min-h-[350px] rounded-3xl transition-transform duration-500 transform-style-3d shadow-sm ${
              isFlipped ? 'rotate-y-180' : ''
            }`}>
              {/* Front Face */}
              <div className="absolute inset-0 bg-white p-8 rounded-3xl border border-black/[0.08] flex flex-col justify-between backface-hidden">
                <div className="text-xs text-[#007aff] font-bold uppercase tracking-wider">Pregunta</div>
                <div className="text-xl md:text-2xl font-bold text-[#1c1c1e] text-center py-8 leading-relaxed">
                  {dueCards[currentIndex].front}
                </div>
                <div className="text-center text-xs text-zinc-400 flex items-center justify-center gap-2">
                  <RotateCw className="w-4 h-4 text-[#007aff]" />
                  <span>Toca para ver respuesta</span>
                </div>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 bg-[#f2f2f7] p-8 rounded-3xl border border-[#007aff]/30 flex flex-col justify-between backface-hidden rotate-y-180">
                <div className="text-xs text-[#007aff] font-bold uppercase tracking-wider">Respuesta</div>
                <div className="text-base md:text-lg font-semibold text-[#1c1c1e] text-center py-6 leading-relaxed whitespace-pre-line">
                  {dueCards[currentIndex].back}
                </div>
                <div className="text-center text-xs text-zinc-500 font-semibold">
                  Evalúa tu recuerdo
                </div>
              </div>
            </div>
          </div>

          {/* Assessment Controls */}
          {isFlipped && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                onClick={(e) => { e.stopPropagation(); handleRating(1); }}
                className="flex-1 py-4 rounded-2xl bg-[#ff3b30] text-white text-xs font-bold shadow-md hover:bg-[#d63328] transition-all"
              >
                Difícil<br/><span className="text-[10px] opacity-80">&lt; 1 día</span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleRating(3); }}
                className="flex-1 py-4 rounded-2xl bg-[#ff9500] text-white text-xs font-bold shadow-md hover:bg-[#e08400] transition-all"
              >
                Normal<br/><span className="text-[10px] opacity-80">
                  {dueCards[currentIndex].progress?.repetitions ? 'Días variados' : '1 día'}
                </span>
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); handleRating(5); }}
                className="flex-1 py-4 rounded-2xl bg-[#34c759] text-white text-xs font-bold shadow-md hover:bg-[#2eaf4f] transition-all"
              >
                Fácil<br/><span className="text-[10px] opacity-80">
                  {dueCards[currentIndex].progress?.repetitions ? 'Mayor plazo' : '6 días'}
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
