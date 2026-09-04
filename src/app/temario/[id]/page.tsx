'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  BookOpen, 
  CheckCircle2, 
  Circle, 
  Clock, 
  CheckSquare, 
  ChevronRight,
  ChevronLeft,
  Share2
} from 'lucide-react';
import topicsData from '@/data/topics.json';
import NativeTopicRenderer from '@/components/NativeTopicRenderer';

export default function TopicDetailPage() {
  const params = useParams();
  const router = useRouter();
  const topicId = params.id as string;

  const topicIndex = topicsData.findIndex(t => t.id === topicId);
  const topic = topicsData[topicIndex];

  const [isCompleted, setIsCompleted] = useState(false);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tai_completed_topics');
    if (saved) {
      const parsed = JSON.parse(saved);
      setCompletedTopics(parsed);
      setIsCompleted(parsed.includes(topicId));
    }
  }, [topicId]);

  if (!topic) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="text-2xl font-bold text-[#1c1c1e]">Tema no encontrado</h2>
        <p className="text-zinc-500 text-sm">El tema solicitado no existe o ha cambiado de identificador.</p>
        <Link href="/temario" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#007aff] text-white text-xs font-semibold">
          <ArrowLeft className="w-4 h-4" /> Volver al temario
        </Link>
      </div>
    );
  }

  const toggleCompleted = () => {
    let updated: string[];
    if (isCompleted) {
      updated = completedTopics.filter(t => t !== topicId);
    } else {
      updated = [...completedTopics, topicId];
    }
    setCompletedTopics(updated);
    setIsCompleted(!isCompleted);
    localStorage.setItem('tai_completed_topics', JSON.stringify(updated));
  };

  const prevTopic = topicIndex > 0 ? topicsData[topicIndex - 1] : null;
  const nextTopic = topicIndex < topicsData.length - 1 ? topicsData[topicIndex + 1] : null;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/temario"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-[#1c1c1e] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al temario</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleCompleted}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              isCompleted
                ? 'bg-[#34c759]/10 border-[#34c759]/30 text-[#34c759]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#34c759]" />
                <span>Leído</span>
              </>
            ) : (
              <>
                <Circle className="w-4 h-4 text-zinc-400" />
                <span>Marcar como leído</span>
              </>
            )}
          </button>

          <Link
            href={`/examenes?topic=${encodeURIComponent(topic.id)}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#007aff] hover:bg-[#0062cc] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Hacer Test</span>
          </Link>
        </div>
      </div>

      {/* Main Topic Container */}
      <div className="system-card p-6 md:p-10 rounded-3xl space-y-6">
        {/* Header Meta Info */}
        <div className="space-y-3 border-b border-black/[0.06] pb-6">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/[0.05] text-zinc-700 border border-black/[0.06]">
              {topic.block}
            </span>
            <div className="flex items-center gap-1 text-xs text-zinc-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>~{topic.readingTimeMinutes} min de lectura</span>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1c1c1e] tracking-tight leading-snug">
            {topic.title}
          </h1>
        </div>

        {/* Native Styled Topic Renderer */}
        <NativeTopicRenderer content={topic.content} />
      </div>

      {/* Footer Topic Navigation */}
      <div className="flex items-center justify-between gap-4 pt-2">
        {prevTopic ? (
          <Link
            href={`/temario/${prevTopic.id}`}
            className="system-card p-4 rounded-2xl flex items-center gap-3 max-w-[48%] group"
          >
            <ChevronLeft className="w-5 h-5 text-[#007aff] group-hover:-translate-x-0.5 transition-transform" />
            <div className="text-left overflow-hidden">
              <div className="text-[10px] text-zinc-400 uppercase font-semibold">Anterior</div>
              <div className="text-xs font-bold text-[#1c1c1e] truncate">{prevTopic.title}</div>
            </div>
          </Link>
        ) : <div />}

        {nextTopic ? (
          <Link
            href={`/temario/${nextTopic.id}`}
            className="system-card p-4 rounded-2xl flex items-center gap-3 max-w-[48%] ml-auto group"
          >
            <div className="text-right overflow-hidden">
              <div className="text-[10px] text-zinc-400 uppercase font-semibold">Siguiente</div>
              <div className="text-xs font-bold text-[#1c1c1e] truncate">{nextTopic.title}</div>
            </div>
            <ChevronRight className="w-5 h-5 text-[#007aff] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        ) : <div />}
      </div>
    </div>
  );
}
