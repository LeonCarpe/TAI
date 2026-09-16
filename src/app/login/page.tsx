'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createAuthClient } from '@neondatabase/auth/next';
import { GraduationCap } from 'lucide-react';

const authClient = createAuthClient();

export default function LoginPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State for email login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);

  useEffect(() => {
    if (session) {
      router.push('/');
    }
  }, [session, router]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authClient.signIn.social({
        provider: 'google',
        callbackURL: '/',
      });
      
      if (res?.error) {
        setError(res.error.message || 'Error al iniciar sesión con Google');
        setLoading(false);
        return;
      }
      
      if (res?.data?.url) {
        window.location.href = res.data.url;
      }
    } catch (err: any) {
      setError(err.message || 'Error al conectar con Google');
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Por favor, introduce email y contraseña');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      let res;
      if (isSignUp) {
        res = await authClient.signUp.email({
          email,
          password,
          name: email.split('@')[0], // Basic name from email
          callbackURL: '/',
        });
      } else {
        res = await authClient.signIn.email({
          email,
          password,
          callbackURL: '/',
        });
      }

      if (res?.error) {
        setError(res.error.message || 'Error en la autenticación por email');
        setLoading(false);
      } else {
        window.location.href = '/';
      }
    } catch (err: any) {
      setError(err.message || 'Error en la autenticación por email');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-3xl border border-black/[0.08] shadow-lg">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg shadow-[#007aff]/30 mb-4 overflow-hidden border border-black/[0.08]">
            <img src="/logo.png" alt="TAI Oposición Logo" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-3xl font-extrabold text-[#1c1c1e] tracking-tight">
            TAI Oposición
          </h2>
          <p className="mt-2 text-sm text-zinc-500">
            Inicia sesión para sincronizar tu progreso
          </p>
        </div>

        {error && (
          <div className="bg-[#ff3b30]/10 border border-[#ff3b30]/30 text-[#ff3b30] p-3 rounded-xl text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <div className="pt-4 space-y-4">
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            type="button"
            className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-black/[0.08] rounded-xl shadow-sm text-sm font-bold text-[#1c1c1e] bg-white hover:bg-zinc-50 disabled:opacity-50 transition-all"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {loading ? 'Cargando...' : 'Continuar con Google'}
          </button>

          <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-zinc-200"></div>
            <span className="flex-shrink-0 mx-4 text-zinc-400 text-xs font-medium uppercase tracking-wider">o usa tu email</span>
            <div className="flex-grow border-t border-zinc-200"></div>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#007aff]/50 focus:border-[#007aff] transition-all text-sm"
                required
              />
            </div>
            <div>
              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#007aff]/50 focus:border-[#007aff] transition-all text-sm"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-[#007aff] hover:bg-[#0056b3] disabled:opacity-50 transition-all"
            >
              {loading ? 'Cargando...' : (isSignUp ? 'Crear cuenta' : 'Iniciar sesión con Email')}
            </button>
          </form>

          <div className="text-center pt-2">
            <button 
              type="button" 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-zinc-500 hover:text-[#007aff] font-medium transition-colors"
            >
              {isSignUp ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate aquí'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
