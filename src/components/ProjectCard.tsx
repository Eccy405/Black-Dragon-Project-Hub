import {
  CheckSquare,
  ChevronRight,
  ExternalLink,
  FolderGit2,
  Pencil,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  getNextPriority,
  getNextStatus,
  type Project,
} from '../types/database';
import type { ViewMode } from './FilterBar';

interface ProjectCardProps {
  project: Project;
  viewMode: ViewMode;
  activeCategory: string;
  activeStack: string;
  onOpenDetail: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
  onCycleStatus: (project: Project) => void;
  onCyclePriority: (project: Project) => void;
  onSelectCategory: (category: string) => void;
  onSelectStack: (tech: string) => void;
}

function QuickLinks({ project, compact = false }: { project: Project; compact?: boolean }) {
  const baseClass = compact
    ? 'inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border transition-all'
    : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-all';

  return (
    <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
      {project.github_url ? (
        <a
          href={project.github_url}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir Repositorio GitHub"
          onClick={(e) => e.stopPropagation()}
          className={`${baseClass} bg-white/[0.06] border-white/15 hover:border-zinc-300/60 hover:bg-white/[0.11] text-zinc-100`}
        >
          <FolderGit2 className="w-3.5 h-3.5 text-zinc-200" />
          <span>GitHub</span>
        </a>
      ) : (
        <span
          title="Sin repositorio GitHub configurado"
          aria-disabled="true"
          className={`${baseClass} bg-transparent border-white/5 text-zinc-500 opacity-35 cursor-not-allowed select-none`}
        >
          <FolderGit2 className="w-3.5 h-3.5" />
          {!compact && <span>GitHub</span>}
        </span>
      )}

      {project.live_url ? (
        <a
          href={project.live_url}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir App Desplegada"
          onClick={(e) => e.stopPropagation()}
          className={`${baseClass} bg-emerald-500/15 border-emerald-400/45 hover:border-emerald-300 hover:bg-emerald-500/25 text-emerald-200`}
        >
          <ExternalLink className="w-3.5 h-3.5 text-emerald-300" />
          <span>Live</span>
        </a>
      ) : (
        <span
          title="Sin URL desplegada configurada"
          aria-disabled="true"
          className={`${baseClass} bg-transparent border-white/5 text-zinc-500 opacity-35 cursor-not-allowed select-none`}
        >
          <ExternalLink className="w-3.5 h-3.5" />
          {!compact && <span>Live</span>}
        </span>
      )}

      {project.gemini_chat_url ? (
        <a
          href={project.gemini_chat_url}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir Chat de Gemini"
          onClick={(e) => e.stopPropagation()}
          className={`${baseClass} bg-violet-500/15 border-violet-400/45 hover:border-violet-300 hover:bg-violet-500/25 text-violet-200`}
        >
          <Sparkles className="w-3.5 h-3.5 text-violet-300" />
          <span>Gemini</span>
        </a>
      ) : (
        <span
          title="Sin Chat de Gemini configurado"
          aria-disabled="true"
          className={`${baseClass} bg-transparent border-white/5 text-zinc-500 opacity-35 cursor-not-allowed select-none`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {!compact && <span>Gemini</span>}
        </span>
      )}
    </div>
  );
}

export function ProjectCard({
  project,
  viewMode,
  activeCategory,
  activeStack,
  onOpenDetail,
  onEdit,
  onDelete,
  onCycleStatus,
  onCyclePriority,
  onSelectCategory,
  onSelectStack,
}: ProjectCardProps) {
  const statusInfo = STATUS_META[project.status];
  const priorityInfo = PRIORITY_META[project.priority];
  const nextStatusLabel = STATUS_META[getNextStatus(project.status)].label;
  const nextPriorityLabel = PRIORITY_META[getNextPriority(project.priority)].label;

  const totalTasks = project.subtasks.length;
  const completedTasks = project.subtasks.filter((t) => t.is_completed).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const isComplete = totalTasks > 0 && progress === 100;

  const statusButton = (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCycleStatus(project);
      }}
      title={`Clic para cambiar estado (→ ${nextStatusLabel})`}
      aria-label={`Estado actual: ${statusInfo.label}. Clic para cambiar a ${nextStatusLabel}`}
      className={`group/badge inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border cursor-pointer select-none transition-all active:scale-95 ${statusInfo.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
      <span>{statusInfo.label}</span>
      <RefreshCw className="w-2.5 h-2.5 opacity-55 group-hover/badge:opacity-100 transition-opacity" />
    </button>
  );

  const priorityButton = (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCyclePriority(project);
      }}
      title={`Clic para cambiar prioridad (→ ${nextPriorityLabel})`}
      aria-label={`Prioridad actual: ${priorityInfo.label}. Clic para cambiar a ${nextPriorityLabel}`}
      className={`group/badge inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border cursor-pointer select-none transition-all active:scale-95 ${priorityInfo.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${priorityInfo.dotClass}`} />
      <span>{priorityInfo.label}</span>
      <RefreshCw className="w-2.5 h-2.5 opacity-55 group-hover/badge:opacity-100 transition-opacity" />
    </button>
  );

  if (viewMode === 'list') {
    return (
      <article
        onClick={() => onOpenDetail(project)}
        className="bd-card bd-card-hover relative overflow-hidden pl-4 pr-3.5 py-3.5 sm:pl-5 sm:pr-4 cursor-pointer flex flex-col lg:flex-row lg:items-center gap-3 justify-between"
      >
        {/* Dynamic Left Status Accent */}
        <div
          className={`absolute inset-y-0 left-0 w-1 bg-gradient-to-b ${statusInfo.accentBarClass}`}
        />

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-zinc-100 text-sm sm:text-base truncate">
              {project.name}
            </h3>
            {statusButton}
            {priorityButton}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectCategory(project.category);
              }}
              title={`Filtrar por categoría: ${project.category}`}
              className={`text-[11px] px-2 py-0.5 rounded-md border transition-colors cursor-pointer ${
                activeCategory === project.category
                  ? 'bg-violet-500/20 border-violet-400/60 text-violet-200'
                  : 'text-zinc-400 bg-white/[0.03] border-white/10 hover:border-violet-400/50 hover:text-violet-200'
              }`}
            >
              {project.category}
            </button>
          </div>

          <div className="flex items-center gap-3 flex-wrap text-xs text-zinc-400">
            {project.stack.length > 0 && (
              <div className="flex items-center gap-1 flex-wrap">
                {project.stack.slice(0, 4).map((tech) => {
                  const isStackActive = activeStack.toLowerCase() === tech.toLowerCase();
                  return (
                    <button
                      key={tech}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectStack(tech);
                      }}
                      title={`Filtrar por tecnología: ${tech}`}
                      className={`px-1.5 py-0.5 rounded border font-mono text-[11px] transition-colors cursor-pointer ${
                        isStackActive
                          ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                          : 'bg-violet-500/10 border-violet-500/20 text-violet-300 hover:border-violet-400/60 hover:bg-violet-500/20'
                      }`}
                    >
                      {tech}
                    </button>
                  );
                })}
                {project.stack.length > 4 && (
                  <span className="text-[11px] text-zinc-500">+{project.stack.length - 4}</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              <CheckSquare
                className={`w-3.5 h-3.5 ${isComplete ? 'text-emerald-400' : 'text-violet-400'}`}
              />
              <span className="font-mono text-[11px]">
                {completedTasks}/{totalTasks} ({progress}%)
              </span>
              <div className="w-16 h-1.5 rounded-full bg-black/60 border border-white/10 overflow-hidden hidden sm:block">
                <div
                  className={`h-full transition-all duration-300 bg-gradient-to-r ${
                    isComplete
                      ? 'from-emerald-500 to-teal-400'
                      : 'from-violet-500 via-purple-500 to-fuchsia-500'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
          <QuickLinks project={project} compact />

          <div
            className="flex items-center gap-1 border-l border-white/10 pl-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onEdit(project)}
              title="Editar proyecto"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-violet-300 hover:bg-violet-500/10 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              title="Eliminar proyecto"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenDetail(project)}
              title="Abrir subtareas y prompt"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={() => onOpenDetail(project)}
      className="bd-card bd-card-hover relative overflow-hidden p-4 sm:p-5 cursor-pointer flex flex-col h-full group"
    >
      {/* Dynamic Top Status Accent Line */}
      <div
        className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${statusInfo.accentBarClass}`}
      />

      <div className="flex flex-col flex-1 min-w-0 space-y-3 pt-0.5">
        {/* Top Row: Interactive Status & Priority Pills + Actions */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {statusButton}
            {priorityButton}
          </div>

          <div
            className="flex items-center gap-0.5 opacity-75 group-hover:opacity-100 transition-opacity shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => onEdit(project)}
              title="Editar proyecto"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-violet-300 hover:bg-violet-500/10 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              title="Eliminar proyecto"
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Category, Title & Description */}
        <div className="min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectCategory(project.category);
            }}
            title={`${project.category} — Clic para filtrar por esta categoría`}
            className={`block max-w-full truncate text-left text-[11px] uppercase tracking-wider font-semibold mb-1 rounded transition-colors cursor-pointer ${
              activeCategory === project.category
                ? 'text-violet-200 underline underline-offset-4 decoration-violet-400'
                : 'text-violet-400/90 hover:text-violet-300 hover:underline underline-offset-4'
            }`}
          >
            {project.category}
          </button>

          <h3
            title={project.name}
            className="text-base sm:text-lg font-bold text-zinc-100 group-hover:text-white transition-colors leading-snug line-clamp-2 min-h-[2.75rem]"
          >
            {project.name}
          </h3>

          {project.description.trim() ? (
            <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed min-h-[2.45rem]">
              {project.description}
            </p>
          ) : (
            <p className="text-xs text-zinc-600 italic mt-1.5 leading-relaxed min-h-[2.45rem]">
              Sin descripción
            </p>
          )}
        </div>

        {/* Compact Single-Row Stack */}
        <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden min-h-[1.625rem]">
          {project.stack.length > 0 ? (
            <>
              {project.stack.slice(0, 3).map((tech) => {
                const isStackActive = activeStack.toLowerCase() === tech.toLowerCase();
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectStack(tech);
                    }}
                    title={`Filtrar por tecnología: ${tech}`}
                    className={`px-2 py-0.5 rounded-md border font-mono text-[11px] truncate max-w-[130px] shrink-0 transition-colors cursor-pointer ${
                      isStackActive
                        ? 'bg-sky-500/20 border-sky-400/70 text-sky-200'
                        : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:border-violet-400/60 hover:bg-violet-500/15 hover:text-violet-200'
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
              {project.stack.length > 3 && (
                <span
                  title={project.stack.slice(3).join(', ')}
                  className="text-[11px] font-mono text-zinc-400 bg-white/[0.03] border border-white/10 px-1.5 py-0.5 rounded-md shrink-0"
                >
                  +{project.stack.length - 3}
                </span>
              )}
            </>
          ) : (
            <span className="text-[11px] text-zinc-600 italic">Stack por definir</span>
          )}
        </div>
      </div>

      {/* Bottom: Progress & Smart Links (Always Pushed to Bottom) */}
      <div className="mt-auto pt-4">
        <div className="space-y-3 pt-3 border-t border-white/[0.08]">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <CheckSquare
                className={`w-3.5 h-3.5 ${isComplete ? 'text-emerald-400' : 'text-violet-400'}`}
              />
              <span>
                Subtareas ({completedTasks}/{totalTasks})
              </span>
            </span>
            <span
              className={`font-mono font-semibold ${
                isComplete ? 'text-emerald-300' : 'text-zinc-300'
              }`}
            >
              {progress}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-black/60 overflow-hidden border border-white/[0.07]">
            <div
              className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${
                isComplete
                  ? 'from-emerald-500 to-teal-400'
                  : 'from-violet-500 via-purple-500 to-fuchsia-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <QuickLinks project={project} />
        </div>
        </div>
      </div>
    </article>
  );
}
