import { FolderPlus, Plus } from 'lucide-react';

interface EmptyProjectsStateProps {
  onCreateProject: () => void;
}

export function EmptyProjectsState({ onCreateProject }: EmptyProjectsStateProps) {
  return (
    <section className="bd-card p-6 sm:p-10 text-center max-w-xl mx-auto my-6">
      <div className="w-12 h-12 rounded-2xl bg-violet-950/70 border border-violet-500/40 flex items-center justify-center mx-auto mb-4">
        <FolderPlus className="w-6 h-6 text-violet-400" />
      </div>

      <h2 className="text-xl font-bold text-zinc-100">Aún no tienes proyectos</h2>
      <p className="text-sm text-zinc-400 mt-2 max-w-md mx-auto leading-relaxed">
        Empieza creando tu primer proyecto para organizar subtareas, enlaces y prompts sincronizados
        en la nube.
      </p>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={onCreateProject}
          className="bd-btn-primary w-full sm:w-auto px-5 py-2.5"
        >
          <Plus className="w-4 h-4" />
          <span>Crear Proyecto</span>
        </button>
      </div>
    </section>
  );
}
