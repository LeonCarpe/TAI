'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, Trophy, CheckSquare, BookOpen, AlertTriangle, Trash2 } from 'lucide-react';
import topicsData from '@/data/topics.json';
import questionsData from '@/data/questions.json';

export default function EstadisticasPage() {
  const [history, setHistory] = useState<any[]>([]);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [failedQuestions, setFailedQuestions] = useState<string[]>([]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('tai_test_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    const savedTopics = localStorage.getItem('tai_completed_topics');
    if (savedTopics) setCompletedTopics(JSON.parse(savedTopics));

    const savedErrors = localStorage.getItem('tai_failed_questions');
    if (savedErrors) setFailedQuestions(JSON.parse(savedErrors));
  }, []);

  const clearHistory = () => {
    if (confirm('¿Deseas borrar todo el historial de exámenes?')) {
      localStorage.removeItem('tai_test_history');
      setHistory([]);
    }
  };

  const clearErrors = () => {
    if (confirm('¿Deseas vaciar el cuaderno de errores?')) {
      localStorage.removeItem('tai_failed_questions');
      setFailedQuestions([]);
    }
  };

  const totalTopics = topicsData.length;
  const avgScore = history.length > 0 
    ? Math.round(history.reduce((a, b) => a + b.scorePercent, 0) / history.length) 
    : 0;

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="border-b border-black/[0.06] pb-5 space-y-2">
        <h1 className="text-3xl font-extrabold text-[#1c1c1e] tracking-tight flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-[#007aff]" />
          Estadísticas y Rendimiento
        </h1>
        <p className="text-zinc-500 text-sm">
          Métricas de evolución personal, avance en el temario e historial de simulacros.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="system-card p-5 rounded-2xl space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <BookOpen className="w-4 h-4 text-[#007aff]" />
            <span>Temas Leídos</span>
          </div>
          <div className="text-2xl font-extrabold text-[#1c1c1e]">
            {completedTopics.length} / {totalTopics}
          </div>
          <div className="text-[11px] text-[#007aff] font-semibold">
            {Math.round((completedTopics.length / totalTopics) * 100)}% del temario
          </div>
        </div>

        <div className="system-card p-5 rounded-2xl space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <CheckSquare className="w-4 h-4 text-[#007aff]" />
            <span>Simulacros Hechos</span>
          </div>
          <div className="text-2xl font-extrabold text-[#1c1c1e]">{history.length}</div>
          <div className="text-[11px] text-zinc-500 font-semibold">Sesiones completadas</div>
        </div>

        <div className="system-card p-5 rounded-2xl space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <Trophy className="w-4 h-4 text-[#34c759]" />
            <span>Promedio de Acierto</span>
          </div>
          <div className="text-2xl font-extrabold text-[#1c1c1e]">{avgScore}%</div>
          <div className="text-[11px] text-[#34c759] font-semibold">
            {avgScore >= 50 ? 'Nivel Apto' : 'Requiere refuerzo'}
          </div>
        </div>

        <div className="system-card p-5 rounded-2xl space-y-2">
          <div className="text-xs text-zinc-500 flex items-center gap-2 font-medium">
            <AlertTriangle className="w-4 h-4 text-[#ff9500]" />
            <span>Preguntas Falladas</span>
          </div>
          <div className="text-2xl font-extrabold text-[#1c1c1e]">{failedQuestions.length}</div>
          <div className="text-[11px] text-[#ff9500] font-semibold">En cuaderno de errores</div>
        </div>
      </div>

      {/* Error Notebook Quick Action */}
      {failedQuestions.length > 0 && (
        <div className="system-card p-6 rounded-3xl bg-[#ff9500]/10 border-[#ff9500]/30 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-[#1c1c1e]">Tienes {failedQuestions.length} preguntas pendientes en tu cuaderno de errores</h3>
            <p className="text-xs text-zinc-600">Repasa únicamente tus fallos anteriores para asegurar el 100% de aciertos.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearErrors}
              className="p-2.5 rounded-xl bg-white border border-black/[0.08] text-zinc-600 hover:text-[#ff3b30] shadow-sm transition-colors"
              title="Vaciar cuaderno de errores"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* History Table */}
      <div className="system-card p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#1c1c1e]">Historial de Tests</h3>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-xs text-zinc-500 hover:text-[#ff3b30] transition-colors flex items-center gap-1 font-medium"
            >
              <Trash2 className="w-3.5 h-3.5" /> Borrar historial
            </button>
          )}
        </div>

        {history.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-black/[0.06] text-zinc-500 uppercase font-semibold">
                <tr>
                  <th className="pb-3">Fecha</th>
                  <th className="pb-3">Modo</th>
                  <th className="pb-3">Nota Ponderada</th>
                  <th className="pb-3">Porcentaje</th>
                  <th className="pb-3">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05] text-zinc-700">
                {history.slice().reverse().map((item, idx) => (
                  <tr key={idx} className="hover:bg-black/[0.02]">
                    <td className="py-3 font-mono">{new Date(item.date).toLocaleDateString('es-ES')}</td>
                    <td className="py-3 capitalize">{item.mode}</td>
                    <td className="py-3 font-bold text-[#1c1c1e]">{item.netScore} / {item.totalQuestions}</td>
                    <td className="py-3">{item.scorePercent}%</td>
                    <td className="py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        item.scorePercent >= 50 ? 'bg-[#34c759]/15 text-[#34c759]' : 'bg-[#ff3b30]/15 text-[#ff3b30]'
                      }`}>
                        {item.scorePercent >= 50 ? 'Apto' : 'No Apto'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 text-center py-6">Aún no has realizado ningún test o simulacro.</p>
        )}
      </div>
    </div>
  );
}
