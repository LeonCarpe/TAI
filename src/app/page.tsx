'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  CheckSquare, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  Trophy, 
  Clock, 
  ShieldCheck, 
  Zap, 
  Database, 
  Network, 
  FileText,
  Flame
} from 'lucide-react';
import topicsData from '@/data/topics.json';
import questionsData from '@/data/questions.json';

export default function Home() {
  const [stats, setStats] = useState({
    completedTopics: 0,
    testsTaken: 0,
    averageScore: 0,
  });

  useEffect(() => {
    // Load local storage progress
    const savedProgress = localStorage.getItem('tai_completed_topics');
    const savedTests = localStorage.getItem('tai_test_history');
    
    let completedCount = 0;
    if (savedProgress) {
      completedCount = JSON.parse(savedProgress).length;
    }
    
    let testsCount = 0;
    let avg = 0;
    if (savedTests) {
      const history = JSON.parse(savedTests);
      testsCount = history.length;
      if (testsCount > 0) {
        const sum = history.reduce((acc: number, curr: any) => acc + curr.scorePercent, 0);
        avg = Math.round(sum / testsCount);
      }
    }

    setStats({
      completedTopics: completedCount,
      testsTaken: testsCount,
      averageScore: avg,
    });
  }, []);

  const totalTopics = topicsData.length;
  const totalQuestions = questionsData.length;

  const blocks = [
    {
      id: 'Bloque I',
      title: 'Bloque I: Organización del Estado y Administración Pública',
      description: 'Constitución, TREBEP, Ley 39/2015, Transparencia, LOPD, ENS y ENI.',
      color: 'from-amber-500/20 to-orange-500/20 border-amber-500/30',
      iconColor: 'text-amber-400',
      icon: ShieldCheck,
      count: topicsData.filter(t => t.block === 'Bloque I').length
    },
    {
      id: 'Bloque II',
      title: 'Bloque II: Tecnología Básica y Sistemas Operativos',
      description: 'Informática básica, Periféricos, Estructuras de Datos, Windows y Linux.',
      color: 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
      iconColor: 'text-blue-400',
      icon: Zap,
      count: topicsData.filter(t => t.block === 'Bloque II').length
    },
    {
      id: 'Bloque III',
      title: 'Bloque III: Desarrollo de Sistemas',
      description: 'BBDD, SQL, POO, UML, Java EE, .NET, Web, Accesibilidad y Git.',
      color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/30',
      iconColor: 'text-emerald-400',
      icon: Database,
      count: topicsData.filter(t => t.block === 'Bloque III').length
    },
    {
      id: 'Bloque IV',
      title: 'Bloque IV: Sistemas, Redes y Seguridad',
      description: 'Admin SO, BBDD, Correo, Contenedores (Docker), TCP/IP, VPN y Seguridad.',
      color: 'from-purple-500/20 to-indigo-500/20 border-purple-500/30',
      iconColor: 'text-purple-400',
      icon: Network,
      count: topicsData.filter(t => t.block === 'Bloque IV').length
    }
  ];

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/60 via-slate-900/80 to-purple-900/60 border border-indigo-500/30 p-6 md:p-10 backdrop-blur-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            <span>Convocatoria AGE TAI 2026 · App Progresiva</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Preparación Integral para el Examen <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-emerald-400 bg-clip-text text-transparent">TAI AGE</span>
          </h1>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed">
            Temario completo en Markdown, banco de más de <strong className="text-indigo-300">{totalQuestions.toLocaleString()} preguntas reales</strong> explicadas, simulacros oficiales con temporizador y tarjetas de memoria offline.
          </p>

          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              href="/examenes?mode=simulacro"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <CheckSquare className="w-5 h-5" />
              Iniciar Simulacro Oficial (100 min)
            </Link>
            <Link
              href="/temario"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-slate-200 font-semibold text-sm transition-all"
            >
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Explorar Temario ({totalTopics} Temas)
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Statistics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats.completedTopics} / {totalTopics}</div>
            <div className="text-xs text-slate-400">Temas Completados</div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{totalQuestions.toLocaleString()}</div>
            <div className="text-xs text-slate-400">Preguntas Disponibles</div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats.testsTaken}</div>
            <div className="text-xs text-slate-400">Tests Realizados</div>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800/80 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-extrabold text-white">{stats.averageScore}%</div>
            <div className="text-xs text-slate-400">Promedio de Acierto</div>
          </div>
        </div>
      </div>

      {/* Main Action Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link href="/temario" className="glass-card p-6 rounded-3xl border flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors">Temario Completo</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              64 temas estructurados con navegación limpia, estimador de lectura e índice de contenidos.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-indigo-400 group-hover:translate-x-1 transition-transform">
            <span>Ver temas</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </Link>

        <Link href="/examenes" className="glass-card p-6 rounded-3xl border flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
              <CheckSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-purple-300 transition-colors">Simuladores & Test</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Exámenes oficiales, test por temas, cuaderno de errores y corrección instantánea explicada.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-purple-400 group-hover:translate-x-1 transition-transform">
            <span>Hacer un test</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </Link>

        <Link href="/esquemas" className="glass-card p-6 rounded-3xl border flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-emerald-300 transition-colors">Esquemas Gráficos</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Diagramas de arquitectura, modelos TCP/IP vs OSI, esquemas de datos y resúmenes visuales.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition-transform">
            <span>Ver esquemas</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </Link>

        <Link href="/flashcards" className="glass-card p-6 rounded-3xl border flex flex-col justify-between group">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">Flashcards Memoria</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Repaso espaciado para memorizar plazos legales, comandos Linux/Windows, SQL y puertos.
            </p>
          </div>
          <div className="pt-4 flex items-center text-xs font-semibold text-amber-400 group-hover:translate-x-1 transition-transform">
            <span>Repasar tarjetas</span>
            <ArrowRight className="w-4 h-4 ml-1" />
          </div>
        </Link>
      </div>

      {/* Blocks Section */}
      <div className="space-y-4 pt-4">
        <h2 className="text-2xl font-bold text-white tracking-tight">Bloques Oficiales del Programa</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blocks.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.id}
                className={`p-6 rounded-3xl bg-gradient-to-br ${b.color} backdrop-blur-lg flex flex-col justify-between space-y-4`}
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/60 text-xs font-semibold text-slate-200">
                      {b.count} Temas
                    </div>
                    <h3 className="text-lg font-bold text-white leading-snug">{b.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{b.description}</p>
                  </div>
                  <div className={`p-3 rounded-2xl bg-slate-900/60 ${b.iconColor}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <Link
                    href={`/temario?block=${encodeURIComponent(b.id)}`}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900/80 hover:bg-slate-900 text-white text-xs font-semibold text-center border border-slate-700/60 transition-colors"
                  >
                    Estudiar Bloque
                  </Link>
                  <Link
                    href={`/examenes?block=${encodeURIComponent(b.id)}`}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600/80 hover:bg-indigo-600 text-white text-xs font-semibold text-center transition-colors"
                  >
                    Hacer Test
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
