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
      <div className="bd-card p-4 flex items-center justify-between relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-zinc-500/60 via-zinc-400/40 to-transparent" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            Total Proyectos
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-zinc-100 mt-1 tabular-nums">{total}</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center">
          <Layers className="w-5 h-5 text-zinc-300" />
        </div>
      </div>

      <div className="bd-card p-4 flex items-center justify-between relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500/40" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            En Desarrollo
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-violet-300 mt-1 tabular-nums">
            {inProgress}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 flex items-center justify-center">
          <Wrench className="w-5 h-5 text-violet-400" />
        </div>
      </div>

      <div className="bd-card p-4 flex items-center justify-between relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-500 via-teal-400 to-transparent" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            Desplegadas
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-emerald-300 mt-1 tabular-nums">
            {deployed}
          </p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
          <Rocket className="w-5 h-5 text-emerald-400" />
        </div>
      </div>

      <div className="bd-card p-4 flex items-center justify-between relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-fuchsia-500 via-violet-500 to-transparent" />
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-400">
            Subtareas
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl sm:text-3xl font-bold text-fuchsia-300 tabular-nums">
              {completionPct}%
            </p>
            <span className="text-xs font-mono text-zinc-500">
              {completedSubtasks}/{totalSubtasks}
            </span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/30 flex items-center justify-center">
          <CheckSquare className="w-5 h-5 text-fuchsia-400" />
        </div>
      </div>
    </section>
  );
}
