import { useEffect, useRef, useState } from 'react';
import { Check, Cloud, Download, FileText, LogOut, Plus, Sparkles } from 'lucide-react';

interface HeaderProps {
  userEmail: string;
  projectCount: number;
  onNewProject: () => void;
  onCopyAiContext: () => Promise<boolean>;
  onExportJson: () => void;
  onExportMarkdown: () => void;
  onSignOut: () => void;
}

export function Header({
  userEmail,
  projectCount,
  onNewProject,
  onCopyAiContext,
  onExportJson,
  onExportMarkdown,
  onSignOut,
}: HeaderProps) {
  const [copiedAi, setCopiedAi] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopyAiClick() {
    if (projectCount === 0) return;
    const ok = await onCopyAiContext();
    if (!ok) return;

    setCopiedAi(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopiedAi(false);
    }, 2000);
  }

  return (
    <header className="sticky top-0 z-30 bg-[#09090b]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#121218] border border-violet-500/40 flex items-center justify-center shrink-0">
            <svg viewBox="0 0 64 64" className="w-6 h-6" aria-hidden="true">
              <path
                d="M32 8L52 20V44L32 56L12 44V20L32 8Z"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="4"
              />
              <path
                d="M32 18L43 25V39L32 46L21 39V25L32 18Z"
                fill="#a855f7"
                fillOpacity="0.25"
                stroke="#c084fc"
                strokeWidth="2"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-zinc-100 truncate">
                Black Dragon <span className="text-violet-400">Hub</span>
              </h1>
              <span
                title="Sincronizado con Supabase"
                className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-violet-950/70 text-violet-300 border border-violet-500/30"
              >
                <Cloud className="w-3 h-3" />
                Cloud Sync
              </span>
            </div>
            <p className="text-xs text-zinc-500 truncate max-w-[180px] sm:max-w-xs">{userEmail}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleCopyAiClick}
            disabled={projectCount === 0}
            aria-label={
              projectCount === 0
                ? 'Agrega al menos un proyecto para copiar el contexto para IA'
                : 'Copiar contexto para IA'
            }
            title={
              projectCount === 0
                ? 'Agrega al menos un proyecto para copiar el contexto para IA'
                : 'Copiar resumen de tus proyectos listo para pegar en Gemini'
            }
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium px-2.5 sm:px-3 py-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              copiedAi
                ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200'
                : 'bg-[#121218] border-violet-500/40 hover:bg-violet-500/15 hover:border-violet-400/70 text-violet-200'
            }`}
          >
            {copiedAi ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline">¡Copiado!</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                <span className="hidden md:inline">Copiar contexto IA</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onExportJson}
            disabled={projectCount === 0}
            title="Exportar respaldo en JSON"
            className="bd-btn-secondary px-2.5 sm:px-3 py-2 text-xs"
          >
            <Download className="w-3.5 h-3.5 text-violet-400" />
            <span className="hidden lg:inline">Exportar JSON</span>
            <span className="lg:hidden">JSON</span>
          </button>

          <button
            type="button"
            onClick={onExportMarkdown}
            disabled={projectCount === 0}
            title="Exportar respaldo en Markdown"
            className="bd-btn-secondary px-2.5 sm:px-3 py-2 text-xs"
          >
            <FileText className="w-3.5 h-3.5 text-fuchsia-400" />
            <span className="hidden lg:inline">Exportar MD</span>
            <span className="lg:hidden">MD</span>
          </button>

          <button
            type="button"
            onClick={onNewProject}
            className="bd-btn-primary px-3 sm:px-4 py-2 text-xs sm:text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo</span>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            title="Cerrar sesión"
            className="bd-btn-ghost border border-transparent hover:border-white/10 px-2.5 py-2 text-xs text-zinc-400 hover:text-rose-300"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden xl:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
