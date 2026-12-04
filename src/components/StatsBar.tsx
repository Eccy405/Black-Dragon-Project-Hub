import { Layers, Rocket, Wrench, CheckSquare } from 'lucide-react';
import type { Project } from '../types/database';

interface StatsBarProps {
  projects: Project[];
}

export function StatsBar({ projects }: StatsBarProps) {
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

  return (
    <section aria-label="Resumen de proyectos" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="bd-card p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">Total Proyectos</p>
          <p className="text-2xl font-bold text-zinc-100 mt-1">{total}</p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-[#272734] flex items-center justify-center">
          <Layers className="w-5 h-5 text-zinc-300" />
        </div>
      </div>

      <div className="bd-card p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">En Desarrollo</p>
          <p className="text-2xl font-bold text-violet-300 mt-1">{inProgress}</p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-violet-950/60 border border-violet-500/30 flex items-center justify-center">
          <Wrench className="w-5 h-5 text-violet-400" />
        </div>
      </div>

      <div className="bd-card p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">Desplegadas</p>
          <p className="text-2xl font-bold text-emerald-300 mt-1">{deployed}</p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-center">
          <Rocket className="w-5 h-5 text-emerald-400" />
        </div>
      </div>

      <div className="bd-card p-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-zinc-400">Subtareas</p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl font-bold text-fuchsia-300">{completionPct}%</p>
            <span className="text-xs text-zinc-500">
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-lg bg-fuchsia-950/50 border border-fuchsia-500/30 flex items-center justify-center">
          <CheckSquare className="w-5 h-5 text-fuchsia-400" />
        </div>
      </div>
    </section>
  );
}
