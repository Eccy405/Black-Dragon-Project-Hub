import { useState, type FormEvent } from 'react';
import { ShieldCheck, Lock, Mail, AlertCircle, CheckCircle2, Terminal } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setInfo(
            'Cuenta creada. Revisa tu correo para confirmar tu dirección antes de iniciar sesión (o desactiva "Confirm email" en Supabase Auth para acceso inmediato).',
          );
          setMode('login');
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error de autenticación.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090b] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[#121218] border border-violet-500/40 flex items-center justify-center mb-4 shadow-lg shadow-violet-950/40">
            <svg viewBox="0 0 64 64" className="w-9 h-9" aria-hidden="true">
              <path
                d="M32 8L52 20V44L32 56L12 44V20L32 8Z"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="3.5"
              />
              <path
                d="M32 17L44 24.5V39.5L32 47L20 39.5V24.5L32 17Z"
                fill="#a855f7"
                fillOpacity="0.22"
                stroke="#c084fc"
                strokeWidth="2"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Black Dragon <span className="text-violet-400">Project Hub</span>
          </h1>
          <p className="text-sm text-zinc-400 mt-1.5">
            Centro personal de proyectos, ideas y tareas sincronizado en la nube
          </p>
        </div>

        {/* Missing Env Notice */}
        {!isSupabaseConfigured ? (
          <div className="bd-card p-6 border-amber-500/40">
            <div className="flex items-start gap-3">
              <Terminal className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-3 text-sm">
                <h2 className="font-semibold text-amber-200">Configuración de Supabase pendiente</h2>
                <p className="text-zinc-400 leading-relaxed">
                  No se detectaron las variables <code className="text-violet-300">VITE_SUPABASE_URL</code> y{' '}
                  <code className="text-violet-300">VITE_SUPABASE_ANON_KEY</code>.
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-zinc-300 text-xs">
                  <li>Ejecuta <code className="text-violet-300">supabase/schema.sql</code> en tu proyecto de Supabase.</li>
                  <li>Copia <code className="text-violet-300">.env.example</code> a <code className="text-violet-300">.env.local</code> y coloca tus credenciales.</li>
                  <li>Reinicia el servidor o configura las variables en Vercel / Cloudflare Pages.</li>
                </ol>
              </div>
            </div>
          </div>
        ) : (
          <div className="bd-card p-6 sm:p-7 shadow-2xl shadow-black/60">
            {/* Mode Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#09090b] border border-[#272734] rounded-lg mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className={`py-2 text-sm font-medium rounded-md transition-colors ${
                  mode === 'login'
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`py-2 text-sm font-medium rounded-md transition-colors ${
                  mode === 'signup'
                    ? 'bg-violet-600 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Crear Cuenta
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 flex items-start gap-2.5 text-xs text-rose-200">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 flex items-start gap-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{info}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu@correo.com"
                    className="bd-input pl-10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="auth-password" className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Contraseña
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="auth-password"
                    type="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bd-input pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading} className="bd-btn-primary w-full mt-2">
                {loading
                  ? 'Procesando...'
                  : mode === 'login'
                    ? 'Entrar al Hub'
                    : 'Registrar Cuenta'}
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-[#272734] flex items-center justify-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-violet-400" />
              <span>Protegido con Supabase Auth & Row Level Security</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
