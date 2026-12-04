import { Layers, Rocket, Wrench, CheckSquare } from 'lucide-react';
import type { Project, ProjectStatus } from '../types/database';

interface StatsBarProps {
  projects: Project[];
  activeStatus: ProjectStatus | 'all';
  pendingSubtasksOnly: boolean;
  hasActiveFilters: boolean;
  onShowAll: () => void;
  onToggleInProgress: () => void;
  onToggleDeployed: () => void;
  onTogglePendingSubtasks: () => void;
}

export function StatsBar({
  projects,
  activeStatus,
  pendingSubtasksOnly,
  hasActiveFilters,
  onShowAll,
  onToggleInProgress,
  onToggleDeployed,
  onTogglePendingSubtasks,
}: StatsBarProps) {
  const total = projects.length;
  const inProgress = projects.filter((p) => p.status === 'in_progress').length;
  const deployed = projects.filter((p) => p.status === 'deployed').length;

  const totalSubtasks = projects.reduce((acc, p) => acc + p.subtasks.length, 0);
  const completedSubtasks = projects.reduce(
    (acc, p) => acc + p.subtasks.filter((s) => s.is_completed).length,
    0,
  );
  const completionPct =
    totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const isAllActive = !hasActiveFilters;
  const isInProgressActive = activeStatus === 'in_progress' && !pendingSubtasksOnly;
  const isDeployedActive = activeStatus === 'deployed' && !pendingSubtasksOnly;
  const isPendingActive = pendingSubtasksOnly;

  const baseCard =
    'bd-card p-4 flex items-center justify-between relative overflow-hidden text-left cursor-pointer transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70';

  return (
    <section aria-label="Resumen interactivo de proyectos" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* TOTAL PROYECTOS */}
      <button
        type="button"
        onClick={onShowAll}
        title="Mostrar todos los proyectos y limpiar filtros"
        aria-pressed={isAllActive}
        className={`${baseCard} ${
          isAllActive
            ? 'border-zinc-400/50 ring-1 ring-zinc-400/30 shadow-md shadow-black/40'
            : 'hover:border-white/25'
        }`}
      >
        <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-zinc-400/80 via-zinc-300/40 to-transparent" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            Total Proyectos
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-zinc-100 mt-1 tabular-nums">{total}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5 text-zinc-300" />
        </div>
      </button>

      {/* EN DESARROLLO */}
      <button
        type="button"
        onClick={onToggleInProgress}
        title={
          isInProgressActive
            ? 'Clic para quitar el filtro En Desarrollo'
            : 'Filtrar proyectos En Desarrollo'
        }
        aria-pressed={isInProgressActive}
        className={`${baseCard} ${
          isInProgressActive
            ? 'border-violet-400/75 ring-1 ring-violet-500/45 shadow-lg shadow-violet-950/40'
            : 'hover:border-violet-500/45'
        }`}
      >
        <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500/50" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            En Desarrollo
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-violet-300 mt-1 tabular-nums">
            {inProgress}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center shrink-0">
          <Wrench className="w-5 h-5 text-violet-400" />
        </div>
      </button>

      {/* DESPLEGADAS */}
      <button
        type="button"
        onClick={onToggleDeployed}
        title={
          isDeployedActive
            ? 'Clic para quitar el filtro Desplegadas'
            : 'Filtrar proyectos Desplegadas'
        }
        aria-pressed={isDeployedActive}
        className={`${baseCard} ${
          isDeployedActive
            ? 'border-emerald-400/75 ring-1 ring-emerald-500/45 shadow-lg shadow-emerald-950/40'
            : 'hover:border-emerald-500/45'
        }`}
      >
        <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-emerald-500 via-teal-400 to-transparent" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            Desplegadas
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-300 mt-1 tabular-nums">
            {deployed}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0">
          <Rocket className="w-5 h-5 text-emerald-400" />
        </div>
      </button>

      {/* SUBTAREAS PENDIENTES */}
      <button
        type="button"
        onClick={onTogglePendingSubtasks}
        title={
          isPendingActive
            ? 'Clic para quitar el filtro de subtareas pendientes'
            : 'Filtrar proyectos con subtareas pendientes'
        }
        aria-pressed={isPendingActive}
        className={`${baseCard} ${
          isPendingActive
            ? 'border-fuchsia-400/75 ring-1 ring-fuchsia-500/45 shadow-lg shadow-fuchsia-950/40'
            : 'hover:border-fuchsia-500/45'
        }`}
      >
        <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-fuchsia-500 via-violet-500 to-transparent" />
        <div>
          <div className="flex items-center gap-1.5">
            <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
              Subtareas
            </p>
            {isPendingActive && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/40">
                Pendientes
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl sm:text-3xl font-bold text-fuchsia-300 tabular-nums">
              {completionPct}%
            </p>
            <span className="text-xs font-mono text-zinc-500">
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/30 flex items-center justify-center shrink-0">
          <CheckSquare className="w-5 h-5 text-fuchsia-400" />
        </div>
      </button>
    </section>
  );
}
