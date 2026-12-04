import { Plus, Sparkles } from 'lucide-react';
import { INITIAL_BACKLOG } from '../data/initialBacklog';

interface EmptyBacklogStateProps {
  loadingBacklog: boolean;
  onLoadInitialBacklog: () => void;
  onCreateManual: () => void;
}

export function EmptyBacklogState({
  loadingBacklog,
  onLoadInitialBacklog,
  onCreateManual,
}: EmptyBacklogStateProps) {
  return (
    <section className="bd-card p-6 sm:p-10 text-center max-w-2xl mx-auto my-6">
      <div className="w-12 h-12 rounded-2xl bg-violet-950/70 border border-violet-500/40 flex items-center justify-center mx-auto mb-4">
        <Sparkles className="w-6 h-6 text-violet-400" />
      </div>

      <h2 className="text-xl font-bold text-zinc-100">Tu Black Dragon Hub está listo</h2>
      <p className="text-sm text-zinc-400 mt-2 max-w-lg mx-auto leading-relaxed">
        Aún no tienes proyectos guardados en tu cuenta de Supabase. Puedes crear uno desde cero o
        cargar automáticamente tu <strong className="text-zinc-200">Backlog Inicial</strong> con tus{' '}
        {INITIAL_BACKLOG.length} ideas principales y subtareas base.
      </p>

      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={onLoadInitialBacklog}
          disabled={loadingBacklog}
          className="bd-btn-primary w-full sm:w-auto px-5 py-2.5"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loadingBacklog ? 'Cargando Backlog...' : 'Cargar Backlog Inicial'}</span>
        </button>

        <button
          type="button"
          onClick={onCreateManual}
          disabled={loadingBacklog}
          className="bd-btn-secondary w-full sm:w-auto px-5 py-2.5"
        >
          <Plus className="w-4 h-4" />
          <span>Crear Proyecto Manualmente</span>
        </button>
      </div>

      <div className="mt-6 pt-5 border-t border-[#272734] text-left">
        <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2.5">
          Proyectos incluidos en el Backlog Inicial:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-zinc-300">
          {INITIAL_BACKLOG.map((item) => (
            <div key={item.name} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" />
              <span className="truncate">{item.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
