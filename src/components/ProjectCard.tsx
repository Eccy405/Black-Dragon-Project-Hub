import {
  CheckSquare,
  ExternalLink,
  FolderGit2,
  Pencil,
  Sparkles,
  Trash2,
  ChevronRight,
} from 'lucide-react';
import { PRIORITY_META, STATUS_META, type Project } from '../types/database';
import type { ViewMode } from './FilterBar';

interface ProjectCardProps {
  project: Project;
  viewMode: ViewMode;
  onOpenDetail: (project: Project) => void;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

function QuickLinks({ project, compact = false }: { project: Project; compact?: boolean }) {
  const linkClass = compact
    ? 'inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs border transition-colors'
    : 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors';

  return (
    <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
      {project.github_url ? (
        <a
          href={project.github_url}
          target="_blank"
          rel="noopener noreferrer"
          title="Abrir Repositorio GitHub"
          className={`${linkClass} bg-[#09090b] border-[#272734] hover:border-zinc-500 text-zinc-200 hover:text-white`}
        >
          <FolderGit2 className="w-3.5 h-3.5 text-zinc-300" />
          <span>GitHub</span>
        </a>
      ) : (
        <span
          title="Sin repositorio GitHub configurado"
          className={`${linkClass} bg-[#09090b]/40 border-[#272734]/60 text-zinc-600 cursor-not-allowed`}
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
          className={`${linkClass} bg-emerald-950/50 border-emerald-500/40 hover:border-emerald-400 text-emerald-200 hover:text-emerald-100`}
        >
          <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
          <span>Live</span>
        </a>
      ) : (
        <span
          title="Sin URL desplegada configurada"
          className={`${linkClass} bg-[#09090b]/40 border-[#272734]/60 text-zinc-600 cursor-not-allowed`}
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
          className={`${linkClass} bg-violet-950/60 border-violet-500/40 hover:border-violet-400 text-violet-200 hover:text-violet-100`}
        >
          <Sparkles className="w-3.5 h-3.5 text-violet-400" />
          <span>Gemini</span>
        </a>
      ) : (
        <span
          title="Sin Chat de Gemini configurado"
          className={`${linkClass} bg-[#09090b]/40 border-[#272734]/60 text-zinc-600 cursor-not-allowed`}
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
  onOpenDetail,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  const statusInfo = STATUS_META[project.status];
  const priorityInfo = PRIORITY_META[project.priority];

  const totalTasks = project.subtasks.length;
  const completedTasks = project.subtasks.filter((t) => t.is_completed).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  if (viewMode === 'list') {
    return (
      <article
        onClick={() => onOpenDetail(project)}
        className="bd-card bd-card-hover p-3.5 sm:px-4 sm:py-3.5 cursor-pointer flex flex-col lg:flex-row lg:items-center gap-3 justify-between"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-zinc-100 text-sm sm:text-base truncate">
              {project.name}
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusInfo.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
              {statusInfo.label}
            </span>
            <span
              className={`inline-flex items-center text-[11px] font-medium px-2 py-0.5 rounded-full border ${priorityInfo.badgeClass}`}
            >
              {priorityInfo.label}
            </span>
            <span className="text-xs text-zinc-400 bg-[#09090b] border border-[#272734] px-2 py-0.5 rounded-md">
              {project.category}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap text-xs text-zinc-400">
            {project.stack.length > 0 && (
              <div className="flex items-center gap-1 flex-wrap">
                {project.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="px-1.5 py-0.5 rounded bg-violet-950/30 border border-violet-500/20 text-violet-300 font-mono text-[11px]"
                  >
                    {tech}
                  </span>
                ))}
                {project.stack.length > 4 && (
                  <span className="text-[11px] text-zinc-500">+{project.stack.length - 4}</span>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5">
              <CheckSquare className="w-3.5 h-3.5 text-violet-400" />
              <span>
                {completedTasks}/{totalTasks} ({progress}%)
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-2.5 shrink-0">
          <QuickLinks project={project} compact />

          <div
            className="flex items-center gap-1 border-l border-[#272734] pl-2"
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
      className="bd-card bd-card-hover p-4 sm:p-5 cursor-pointer flex flex-col justify-between gap-4 group"
    >
      <div className="space-y-3">
        {/* Top Row: Badges + Actions */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${statusInfo.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`} />
              {statusInfo.label}
            </span>
            <span
              className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border ${priorityInfo.badgeClass}`}
            >
              {priorityInfo.label}
            </span>
          </div>

          <div
            className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100"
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

        {/* Title & Category */}
        <div>
          <p className="text-[11px] uppercase tracking-wider font-medium text-violet-400/90 mb-1">
            {project.category}
          </p>
          <h3 className="text-base sm:text-lg font-bold text-zinc-100 group-hover:text-violet-200 transition-colors leading-snug">
            {project.name}
          </h3>
          {project.notes_prompt && (
            <p className="text-xs text-zinc-400 mt-1.5 line-clamp-2 leading-relaxed">
              {project.notes_prompt}
            </p>
          )}
        </div>

        {/* Stack */}
        {project.stack.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {project.stack.slice(0, 5).map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded-md bg-[#09090b] border border-[#272734] text-zinc-300 font-mono text-[11px]"
              >
                {tech}
              </span>
            ))}
            {project.stack.length > 5 && (
              <span className="text-[11px] text-zinc-500">+{project.stack.length - 5}</span>
            )}
          </div>
        )}
      </div>

      {/* Bottom: Progress & Quick Links */}
      <div className="space-y-3 pt-3 border-t border-[#272734]/80">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-zinc-400">
              <CheckSquare className="w-3.5 h-3.5 text-violet-400" />
              Subtareas ({completedTasks}/{totalTasks})
            </span>
            <span className="font-mono text-zinc-300 font-medium">{progress}%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-[#09090b] overflow-hidden border border-[#272734]/60">
            <div
              className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <QuickLinks project={project} />
        </div>
      </div>
    </article>
  );
}
