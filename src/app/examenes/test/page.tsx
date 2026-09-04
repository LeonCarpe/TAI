'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowLeft, 
  ChevronLeft, 
  ChevronRight, 
  Flag
} from 'lucide-react';
import questionsData from '@/data/questions.json';

interface Question {
  id: string;
  topicId: string;
  block: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  source: string;
}

function TestExecutionContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const mode = searchParams.get('mode') || 'random';
  const topicParam = searchParams.get('topic');
  const blockParam = searchParams.get('block');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [timeLeft, setTimeLeft] = useState<number>(100 * 60);
  const [isFinished, setIsFinished] = useState(false);
  const [scoreData, setScoreData] = useState<{
    correct: number;
    incorrect: number;
    unanswered: number;
    netScore: number;
    scorePercent: number;
    passed: boolean;
  } | null>(null);

  useEffect(() => {
    let filtered = [...questionsData];

    if (mode === 'topic' && topicParam) {
      filtered = filtered.filter(q => q.topicId === topicParam);
    } else if (blockParam && blockParam !== 'Todos') {
      filtered = filtered.filter(q => q.block === blockParam);
    } else if (mode === 'errors') {
      const savedErrors = localStorage.getItem('tai_failed_questions');
      if (savedErrors) {
        const errorIds: string[] = JSON.parse(savedErrors);
        filtered = filtered.filter(q => errorIds.includes(q.id));
      }
    }

    const shuffled = filtered.sort(() => 0.5 - Math.random());
    
    let selected: Question[] = [];
    if (mode === 'simulacro') {
      selected = shuffled.slice(0, 85);
    } else if (mode === 'random') {
      selected = shuffled.slice(0, 20);
    } else {
      selected = shuffled.slice(0, 40);
    }

    if (selected.length === 0) {
      selected = questionsData.slice(0, 20);
    }

    setQuestions(selected);
  }, [mode, topicParam, blockParam]);

  useEffect(() => {
    if (isFinished) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          finishTest();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isFinished]);

  const selectAnswer = (optionIdx: number) => {
    if (isFinished) return;
    setUserAnswers(prev => ({
      ...prev,
      [currentIndex]: optionIdx
    }));
  };

  const toggleFlag = () => {
    setFlagged(prev => ({
      ...prev,
      [currentIndex]: !prev[currentIndex]
    }));
  };

  const finishTest = () => {
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const failedIds: string[] = [];

    questions.forEach((q, idx) => {
      const ans = userAnswers[idx];
      if (ans === undefined) {
        unanswered++;
      } else if (ans === q.correctAnswer) {
        correct++;
      } else {
        incorrect++;
        failedIds.push(q.id);
      }
    });

    const net = Math.max(0, correct - (incorrect / 3));
    const maxScore = questions.length;
    const scorePercent = Math.round((net / maxScore) * 100);
    const passed = scorePercent >= 50;

    const summary = {
      correct,
      incorrect,
      unanswered,
      netScore: Math.round(net * 100) / 100,
      scorePercent,
      passed
    };

    setScoreData(summary);
    setIsFinished(true);

    const existingErrors = localStorage.getItem('tai_failed_questions');
    let updatedErrors = failedIds;
    if (existingErrors) {
      const prevErrors: string[] = JSON.parse(existingErrors);
      updatedErrors = Array.from(new Set([...prevErrors, ...failedIds]));
    }
    localStorage.setItem('tai_failed_questions', JSON.stringify(updatedErrors));

    const history = JSON.parse(localStorage.getItem('tai_test_history') || '[]');
    history.push({
      date: new Date().toISOString(),
      mode,
      scorePercent,
      netScore: summary.netScore,
      totalQuestions: questions.length
    });
    localStorage.setItem('tai_test_history', JSON.stringify(history));

    if (passed) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  };

  if (questions.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-zinc-500">Cargando test...</p>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Controls Bar */}
      <div className="system-card p-4 rounded-2xl flex items-center justify-between gap-4">
        <button
          onClick={() => router.push('/examenes')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-[#1c1c1e] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Salir</span>
        </button>

        {/* Timer */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-black/[0.04] text-[#1c1c1e] font-mono text-sm font-semibold">
          <Clock className="w-4 h-4 text-[#007aff]" />
          <span>{formatTime(timeLeft)}</span>
        </div>

        {!isFinished && (
          <button
            onClick={finishTest}
            className="px-4 py-1.5 rounded-xl bg-[#34c759] hover:bg-[#30d158] text-white text-xs font-bold shadow-sm transition-all"
          >
            Finalizar Examen
          </button>
        )}
      </div>

      {/* Main Execution / Results Screen */}
      {!isFinished ? (
        <div className="system-card p-6 md:p-8 rounded-3xl space-y-6">
          {/* Question Meta Header */}
          <div className="flex items-center justify-between border-b border-black/[0.06] pb-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#007aff]/10 text-[#007aff]">
                Pregunta {currentIndex + 1} de {questions.length}
              </span>
              <span className="text-xs text-zinc-500">{currentQ.block}</span>
            </div>

            <button
              onClick={toggleFlag}
              className={`p-2 rounded-xl transition-colors ${
                flagged[currentIndex]
                  ? 'bg-[#ff9500]/15 text-[#ff9500]'
                  : 'bg-black/[0.04] text-zinc-400 hover:text-zinc-700'
              }`}
              title="Marcar para revisión"
            >
              <Flag className="w-4 h-4" />
            </button>
          </div>

          {/* Question Prompt */}
          <div className="space-y-4">
            <h2 className="text-lg md:text-xl font-bold text-[#1c1c1e] leading-relaxed">
              {currentQ.question}
            </h2>

            {/* Options List */}
            <div className="space-y-2.5 pt-2">
              {currentQ.options.map((opt, optIdx) => {
                const isSelected = userAnswers[currentIndex] === optIdx;
                return (
                  <button
                    key={optIdx}
                    onClick={() => selectAnswer(optIdx)}
                    className={`w-full p-4 rounded-2xl border text-left text-sm font-medium transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-[#007aff]/10 border-[#007aff] text-[#007aff] font-semibold'
                        : 'bg-white border-black/[0.08] text-zinc-800 hover:bg-zinc-50'
                    }`}
                  >
                    <span>{opt}</span>
                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold ${
                      isSelected ? 'bg-[#007aff] text-white border-[#007aff]' : 'border-zinc-300 text-zinc-400'
                    }`}>
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Navigation Controls */}
          <div className="flex items-center justify-between pt-4 border-t border-black/[0.06]">
            <button
              onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-4 py-2 rounded-xl bg-black/[0.05] text-zinc-700 text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>

            {/* Question Quick Selector Grid */}
            <div className="hidden sm:flex gap-1 overflow-x-auto max-w-[300px] p-1">
              {questions.map((_, idx) => {
                const isAns = userAnswers[idx] !== undefined;
                const isCur = idx === currentIndex;
                const isFlg = flagged[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentIndex(idx)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${
                      isCur
                        ? 'bg-[#007aff] text-white'
                        : isFlg
                        ? 'bg-[#ff9500]/20 text-[#ff9500]'
                        : isAns
                        ? 'bg-zinc-200 text-[#1c1c1e]'
                        : 'bg-black/[0.04] text-zinc-400'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentIndex(prev => Math.min(questions.length - 1, prev + 1))}
              disabled={currentIndex === questions.length - 1}
              className="px-4 py-2 rounded-xl bg-black/[0.05] text-zinc-700 text-xs font-semibold disabled:opacity-40 flex items-center gap-1"
            >
              Siguiente <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* Results Breakdown Screen */
        <div className="space-y-8">
          {/* Result Banner */}
          <div className={`p-8 rounded-3xl border flex flex-col md:flex-row items-center justify-between gap-6 ${
            scoreData?.passed
              ? 'bg-[#34c759]/10 border-[#34c759]/30'
              : 'bg-[#ff3b30]/10 border-[#ff3b30]/30'
          }`}>
            <div className="space-y-2 text-center md:text-left">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                scoreData?.passed ? 'bg-[#34c759]/20 text-[#34c759]' : 'bg-[#ff3b30]/20 text-[#ff3b30]'
              }`}>
                {scoreData?.passed ? '¡Apto! - Examen Superado' : 'No Apto - Necesita Repaso'}
              </span>
              <h2 className="text-3xl font-extrabold text-[#1c1c1e]">
                Nota Ponderada: <span className="text-[#007aff]">{scoreData?.netScore}</span> / {questions.length}
              </h2>
              <p className="text-zinc-600 text-xs">
                Fórmula de puntuación oficial AGE: Aciertos - (Fallos / 3).
              </p>
            </div>

            <div className="text-center p-6 rounded-2xl bg-white border border-black/[0.08] min-w-[160px] shadow-sm">
              <div className="text-4xl font-extrabold text-[#1c1c1e]">{scoreData?.scorePercent}%</div>
              <div className="text-xs text-zinc-500 mt-1">Porcentaje Global</div>
            </div>
          </div>

          {/* Detailed Question Review List */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-[#1c1c1e]">Revisión Detallada de Preguntas</h3>

            {questions.map((q, idx) => {
              const userAns = userAnswers[idx];
              const isCorrect = userAns === q.correctAnswer;
              const isUnanswered = userAns === undefined;

              return (
                <div
                  key={q.id}
                  className={`p-6 rounded-2xl border space-y-3 ${
                    isCorrect
                      ? 'bg-[#34c759]/5 border-[#34c759]/30'
                      : isUnanswered
                      ? 'bg-white border-black/[0.08]'
                      : 'bg-[#ff3b30]/5 border-[#ff3b30]/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <h4 className="text-sm font-bold text-[#1c1c1e]">
                      {idx + 1}. {q.question}
                    </h4>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isCorrect
                        ? 'bg-[#34c759]/20 text-[#34c759]'
                        : isUnanswered
                        ? 'bg-zinc-200 text-zinc-600'
                        : 'bg-[#ff3b30]/20 text-[#ff3b30]'
                    }`}>
                      {isCorrect ? 'Correcta' : isUnanswered ? 'No contestada' : 'Incorrecta'}
                    </span>
                  </div>

                  {/* Options */}
                  <div className="space-y-1.5 pt-2">
                    {q.options.map((opt, optIdx) => {
                      const isUserChoice = userAns === optIdx;
                      const isCorrectChoice = q.correctAnswer === optIdx;

                      return (
                        <div
                          key={optIdx}
                          className={`p-3 rounded-xl text-xs font-medium border flex items-center justify-between ${
                            isCorrectChoice
                              ? 'bg-[#34c759]/15 border-[#34c759]/40 text-[#1c1c1e] font-semibold'
                              : isUserChoice
                              ? 'bg-[#ff3b30]/15 border-[#ff3b30]/40 text-[#1c1c1e] font-semibold'
                              : 'bg-white border-black/[0.06] text-zinc-600'
                          }`}
                        >
                          <span>{opt}</span>
                          {isCorrectChoice && <CheckCircle2 className="w-4 h-4 text-[#34c759]" />}
                          {isUserChoice && !isCorrectChoice && <XCircle className="w-4 h-4 text-[#ff3b30]" />}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation */}
                  {q.explanation && (
                    <div className="mt-3 p-3 rounded-xl bg-[#007aff]/5 border border-[#007aff]/20 text-xs text-[#007aff]">
                      <strong>Justificación:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TestExecutionPage() {
  return (
    <Suspense fallback={<div className="text-center py-12 text-zinc-400">Cargando preguntas del examen...</div>}>
      <TestExecutionContent />
    </Suspense>
  );
}
