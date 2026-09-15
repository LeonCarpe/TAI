'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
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
  Bookmark,
  BookmarkCheck,
  MessageSquare,
  Plus,
  Trash2,
  X,
  StickyNote,
  RotateCcw,
  AlignJustify,
} from 'lucide-react';
import topicsData from '@/data/topics.json';
import NativeTopicRenderer from '@/components/NativeTopicRenderer';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Bookmark {
  id: string;
  topicId: string;
  scrollY: number;
  label: string;
  createdAt: string;
}

interface Comment {
  id: string;
  topicId: string;
  text: string;
  createdAt: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getLS<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function setLS(key: string, value: unknown) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function TopicDetailPage() {
  const params = useParams();
  const router = useRouter();
  const topicId = params.id as string;

  const topicIndex = topicsData.findIndex((t) => t.id === topicId);
  const topic = topicsData[topicIndex];

  // Reading state
  const [isCompleted, setIsCompleted] = useState(false);
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [readProgress, setReadProgress] = useState(0); // 0-100

  // Bookmark state
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [showBookmarkPanel, setShowBookmarkPanel] = useState(false);
  const [newBookmarkLabel, setNewBookmarkLabel] = useState('');
  const [addingBookmark, setAddingBookmark] = useState(false);

  // Comment state
  const [comments, setComments] = useState<Comment[]>([]);
  const [showCommentPanel, setShowCommentPanel] = useState(false);
  const [newComment, setNewComment] = useState('');

  // TOC state
  const [showTOC, setShowTOC] = useState(false);
  const [headings, setHeadings] = useState<{ text: string; id: string; level: number }[]>([]);

  const contentRef = useRef<HTMLDivElement>(null);
  const scrollSaveRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Load persisted state on mount ──────────────────────────────────────────
  useEffect(() => {
    const saved = getLS<string[]>('tai_completed_topics', []);
    setCompletedTopics(saved);
    setIsCompleted(saved.includes(topicId));

    const allBookmarks = getLS<Bookmark[]>('tai_bookmarks', []);
    setBookmarks(allBookmarks.filter((b) => b.topicId === topicId));

    const allComments = getLS<Comment[]>('tai_comments', []);
    setComments(allComments.filter((c) => c.topicId === topicId));

    // Restore scroll position
    const savedScroll = getLS<number>(`tai_scroll_${topicId}`, 0);
    if (savedScroll > 0) {
      setTimeout(() => {
        window.scrollTo({ top: savedScroll, behavior: 'smooth' });
      }, 300);
    }
  }, [topicId]);

  // ── Save scroll position & update reading progress on scroll ───────────────
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.round((scrollY / maxScroll) * 100) : 0;
      setReadProgress(pct);

      // Debounce save
      if (scrollSaveRef.current) clearTimeout(scrollSaveRef.current);
      scrollSaveRef.current = setTimeout(() => {
        setLS(`tai_scroll_${topicId}`, scrollY);
      }, 500);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [topicId]);

  // ── Extract headings for TOC ────────────────────────────────────────────────
  useEffect(() => {
    if (!contentRef.current) return;
    const els = contentRef.current.querySelectorAll('h2, h3');
    const extracted: { text: string; id: string; level: number }[] = [];
    els.forEach((el, i) => {
      const id = `heading-${i}`;
      el.id = id;
      extracted.push({
        text: el.textContent || '',
        id,
        level: el.tagName === 'H2' ? 2 : 3,
      });
    });
    setHeadings(extracted);
  }, [topic]);

  // ── Mark topic complete ─────────────────────────────────────────────────────
  const toggleCompleted = () => {
    const updated = isCompleted
      ? completedTopics.filter((t) => t !== topicId)
      : [...completedTopics, topicId];
    setCompletedTopics(updated);
    setIsCompleted(!isCompleted);
    setLS('tai_completed_topics', updated);
  };

  // ── Bookmarks ───────────────────────────────────────────────────────────────
  const addBookmark = () => {
    const label = newBookmarkLabel.trim() || `Página ${Math.round(readProgress)}%`;
    const bm: Bookmark = {
      id: Date.now().toString(),
      topicId,
      scrollY: window.scrollY,
      label,
      createdAt: new Date().toISOString(),
    };
    const all = getLS<Bookmark[]>('tai_bookmarks', []);
    const updated = [...all, bm];
    setLS('tai_bookmarks', updated);
    setBookmarks(updated.filter((b) => b.topicId === topicId));
    setNewBookmarkLabel('');
    setAddingBookmark(false);
  };

  const removeBookmark = (id: string) => {
    const all = getLS<Bookmark[]>('tai_bookmarks', []);
    const updated = all.filter((b) => b.id !== id);
    setLS('tai_bookmarks', updated);
    setBookmarks(updated.filter((b) => b.topicId === topicId));
  };

  const jumpToBookmark = (scrollY: number) => {
    window.scrollTo({ top: scrollY, behavior: 'smooth' });
    setShowBookmarkPanel(false);
  };

  const resetScroll = () => {
    setLS(`tai_scroll_${topicId}`, 0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Comments ────────────────────────────────────────────────────────────────
  const addComment = () => {
    if (!newComment.trim()) return;
    const c: Comment = {
      id: Date.now().toString(),
      topicId,
      text: newComment.trim(),
      createdAt: new Date().toISOString(),
    };
    const all = getLS<Comment[]>('tai_comments', []);
    const updated = [...all, c];
    setLS('tai_comments', updated);
    setComments(updated.filter((x) => x.topicId === topicId));
    setNewComment('');
  };

  const removeComment = (id: string) => {
    const all = getLS<Comment[]>('tai_comments', []);
    const updated = all.filter((c) => c.id !== id);
    setLS('tai_comments', updated);
    setComments(updated.filter((x) => x.topicId === topicId));
  };

  // ── Prev / Next ─────────────────────────────────────────────────────────────
  const prevTopic = topicIndex > 0 ? topicsData[topicIndex - 1] : null;
  const nextTopic = topicIndex < topicsData.length - 1 ? topicsData[topicIndex + 1] : null;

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

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* ── Reading Progress Bar ─────────────────────────────────────── */}
      <div className="fixed top-0 left-0 right-0 h-1 z-50 bg-black/[0.05]">
        <div
          className="h-full bg-[#007aff] transition-all duration-150"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      {/* ── Top Bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <Link
          href="/temario"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-500 hover:text-[#1c1c1e] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Temario</span>
        </Link>

        <div className="flex items-center gap-2 flex-wrap">
          {/* TOC Button */}
          <button
            onClick={() => { setShowTOC(true); setShowBookmarkPanel(false); setShowCommentPanel(false); }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-black/[0.08] text-zinc-700 hover:bg-zinc-50 transition-all shadow-sm"
          >
            <AlignJustify className="w-3.5 h-3.5 text-zinc-400" />
            Índice
          </button>

          {/* Bookmark Button */}
          <button
            onClick={() => { setShowBookmarkPanel(!showBookmarkPanel); setShowCommentPanel(false); setShowTOC(false); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              bookmarks.length > 0
                ? 'bg-[#ff9f0a]/10 border-[#ff9f0a]/30 text-[#b36a00]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {bookmarks.length > 0 ? (
              <BookmarkCheck className="w-3.5 h-3.5 text-[#ff9f0a]" />
            ) : (
              <Bookmark className="w-3.5 h-3.5 text-zinc-400" />
            )}
            {bookmarks.length > 0 ? `${bookmarks.length} marcador${bookmarks.length > 1 ? 'es' : ''}` : 'Marcador'}
          </button>

          {/* Comments Button */}
          <button
            onClick={() => { setShowCommentPanel(!showCommentPanel); setShowBookmarkPanel(false); setShowTOC(false); }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              comments.length > 0
                ? 'bg-[#007aff]/10 border-[#007aff]/30 text-[#007aff]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            {comments.length > 0 ? `${comments.length} nota${comments.length > 1 ? 's' : ''}` : 'Notas'}
          </button>

          {/* Complete Button */}
          <button
            onClick={toggleCompleted}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border shadow-sm ${
              isCompleted
                ? 'bg-[#34c759]/10 border-[#34c759]/30 text-[#34c759]'
                : 'bg-white border-black/[0.08] text-zinc-700 hover:bg-zinc-50'
            }`}
          >
            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5 text-zinc-400" />}
            {isCompleted ? 'Leído' : 'Marcar leído'}
          </button>

          {/* Test Button */}
          <Link
            href={`/examenes?topic=${encodeURIComponent(topic.id)}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#007aff] hover:bg-[#0062cc] text-white text-xs font-semibold transition-colors shadow-sm"
          >
            <CheckSquare className="w-3.5 h-3.5" />
            Test
          </Link>
        </div>
      </div>

      {/* ── Bookmark Panel ───────────────────────────────────────────── */}
      {showBookmarkPanel && (
        <div className="system-card rounded-2xl p-5 border border-[#ff9f0a]/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#ff9f0a]" />
              <span className="text-sm font-bold text-[#1c1c1e]">Marcadores de este tema</span>
            </div>
            <button onClick={() => setShowBookmarkPanel(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Add Bookmark */}
          {addingBookmark ? (
            <div className="flex gap-2">
              <input
                autoFocus
                value={newBookmarkLabel}
                onChange={(e) => setNewBookmarkLabel(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addBookmark()}
                placeholder={`Etiqueta (posición: ${readProgress}%)`}
                className="flex-1 text-xs px-3 py-2 rounded-xl border border-black/[0.08] bg-white focus:outline-none focus:ring-2 focus:ring-[#ff9f0a]/40"
              />
              <button onClick={addBookmark} className="px-3 py-2 rounded-xl bg-[#ff9f0a] text-white text-xs font-bold">
                Guardar
              </button>
              <button onClick={() => setAddingBookmark(false)} className="px-3 py-2 rounded-xl bg-zinc-100 text-zinc-600 text-xs font-bold">
                Cancelar
              </button>
            </div>
          ) : (
            <button
              onClick={() => setAddingBookmark(true)}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#ff9f0a]/10 border border-[#ff9f0a]/20 text-[#b36a00] text-xs font-semibold hover:bg-[#ff9f0a]/20 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Añadir marcador aquí ({readProgress}%)
            </button>
          )}

          {/* Bookmark List */}
          {bookmarks.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-2">
              Sin marcadores. Desplázate al punto que quieras y pulsa «Añadir marcador».
            </p>
          ) : (
            <ul className="space-y-2">
              {bookmarks.map((bm) => (
                <li key={bm.id} className="flex items-center gap-2 group">
                  <button
                    onClick={() => jumpToBookmark(bm.scrollY)}
                    className="flex-1 flex items-center gap-2 text-left px-3 py-2 rounded-xl hover:bg-[#ff9f0a]/10 transition-colors"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[#ff9f0a] shrink-0" />
                    <span className="text-xs font-semibold text-[#1c1c1e] truncate">{bm.label}</span>
                    <span className="ml-auto text-[10px] text-zinc-400 whitespace-nowrap">
                      {new Date(bm.createdAt).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })}
                    </span>
                  </button>
                  <button
                    onClick={() => removeBookmark(bm.id)}
                    className="opacity-0 group-hover:opacity-100 text-zinc-300 hover:text-red-400 transition-all p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Reset scroll */}
          <button
            onClick={resetScroll}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Volver al inicio
          </button>
        </div>
      )}

      {/* ── Comment Panel ────────────────────────────────────────────── */}
      {showCommentPanel && (
        <div className="system-card rounded-2xl p-5 border border-[#007aff]/20 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-[#007aff]" />
              <span className="text-sm font-bold text-[#1c1c1e]">Notas personales</span>
            </div>
            <button onClick={() => setShowCommentPanel(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Add Comment */}
          <div className="space-y-2">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Escribe una nota sobre este tema..."
              rows={3}
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-black/[0.08] bg-white focus:outline-none focus:ring-2 focus:ring-[#007aff]/40 resize-none leading-relaxed"
            />
            <button
              onClick={addComment}
              disabled={!newComment.trim()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#007aff] text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#0062cc] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Añadir nota
            </button>
          </div>

          {/* Comment List */}
          {comments.length === 0 ? (
            <p className="text-xs text-zinc-400 text-center py-2">Sin notas todavía. ¡Añade la primera!</p>
          ) : (
            <ul className="space-y-3">
              {comments.map((c) => (
                <li key={c.id} className="group relative bg-[#f2f2f7] rounded-xl px-4 py-3 space-y-1">
                  <p className="text-xs text-[#1c1c1e] leading-relaxed whitespace-pre-wrap">{c.text}</p>
                  <p className="text-[10px] text-zinc-400">
                    {new Date(c.createdAt).toLocaleString('es-ES', {
                      year: 'numeric', month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                  <button
                    onClick={() => removeComment(c.id)}
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-zinc-300 hover:text-red-400 transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* ── TOC Panel ───────────────────────────────────────────────── */}
      {showTOC && headings.length > 0 && (
        <div className="system-card rounded-2xl p-5 border border-black/[0.06] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlignJustify className="w-4 h-4 text-zinc-500" />
              <span className="text-sm font-bold text-[#1c1c1e]">Índice del tema</span>
            </div>
            <button onClick={() => setShowTOC(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>
          <nav className="space-y-1 max-h-72 overflow-y-auto pr-1">
            {headings.map((h) => (
              <button
                key={h.id}
                onClick={() => {
                  document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  setShowTOC(false);
                }}
                className={`block text-left w-full text-xs hover:text-[#007aff] transition-colors py-1 ${
                  h.level === 2 ? 'font-semibold text-[#1c1c1e]' : 'pl-4 text-zinc-500'
                }`}
              >
                {h.text}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* ── Restored position notice ─────────────────────────────────── */}
      {readProgress > 5 && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#007aff]/[0.07] border border-[#007aff]/20 text-xs">
          <BookOpen className="w-4 h-4 text-[#007aff] shrink-0" />
          <span className="text-zinc-700">
            Posición restaurada — estás en el <strong className="text-[#007aff]">{readProgress}%</strong> del tema.
          </span>
          <button onClick={resetScroll} className="ml-auto text-[#007aff] font-semibold hover:underline whitespace-nowrap">
            Ir al inicio
          </button>
        </div>
      )}

      {/* ── Main Topic Card ───────────────────────────────────────────── */}
      <div className="system-card p-6 md:p-10 rounded-3xl space-y-6">
        {/* Header */}
        <div className="space-y-3 border-b border-black/[0.06] pb-6">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/[0.05] text-zinc-700 border border-black/[0.06]">
              {topic.block}
            </span>
            <div className="flex items-center gap-1 text-xs text-zinc-400 font-medium">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>~{(topic as any).readingTimeMinutes ?? '—'} min</span>
            </div>
            {/* Progress indicator */}
            <div className="ml-auto flex items-center gap-2">
              <div className="w-20 h-1.5 bg-black/[0.06] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#007aff] rounded-full transition-all"
                  style={{ width: `${readProgress}%` }}
                />
              </div>
              <span className="text-[10px] font-bold text-zinc-400">{readProgress}%</span>
            </div>
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1c1c1e] tracking-tight leading-snug">
            {topic.title}
          </h1>
        </div>

        {/* Content */}
        <div ref={contentRef}>
          <NativeTopicRenderer content={topic.content} />
        </div>
      </div>

      {/* ── Footer Navigation ────────────────────────────────────────── */}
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
