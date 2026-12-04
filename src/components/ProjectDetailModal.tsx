import { useEffect, useState, type FormEvent } from 'react';
import {
  Check,
  CheckSquare,
  Copy,
  ExternalLink,
  FolderGit2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  type Project,
  type ProjectStatus,
  type Subtask,
} from '../types/database';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  onStatusChange: (projectId: string, status: ProjectStatus) => Promise<void>;
  onSaveNotes: (projectId: string, notes: string) => Promise<void>;
  onAddSubtask: (projectId: string, title: string) => Promise<void>;
  onToggleSubtask: (subtask: Subtask) => Promise<void>;
  onDeleteSubtask: (subtask: Subtask) => Promise<void>;
}

export function ProjectDetailModal({
  project,
  onClose,
  onEditProject,
  onDeleteProject,
  onStatusChange,
  onSaveNotes,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: ProjectDetailModalProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [notes, setNotes] = useState(project.notes_prompt);
  const [savingNotes, setSavingNotes] = useState(false);
  const [savedNotesFeedback, setSavedNotesFeedback] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setNotes(project.notes_prompt);
  }, [project.id, project.notes_prompt]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const totalTasks = project.subtasks.length;
  const completedTasks = project.subtasks.filter((t) => t.is_completed).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const notesDirty = notes !== project.notes_prompt;

  async function handleAddTask(e: FormEvent) {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    setAddingTask(true);
    try {
      await onAddSubtask(project.id, trimmed);
      setNewTaskTitle('');
    } finally {
      setAddingTask(false);
    }
  }

  async function handleSaveNotes() {
    setSavingNotes(true);
    try {
      await onSaveNotes(project.id, notes);
      setSavedNotesFeedback(true);
      setTimeout(() => setSavedNotesFeedback(false), 1800);
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleCopyPrompt() {
    if (!notes.trim()) return;
    try {
      await navigator.clipboard.writeText(notes);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-HTTPS contexts
      const textarea = document.createElement('textarea');
      textarea.value = notes;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  const priorityInfo = PRIORITY_META[project.priority];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-[#121218] border border-[#272734] rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#272734] flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium uppercase tracking-wider text-violet-400">
                {project.category}
              </span>
              <span className="text-zinc-600">•</span>
              <span
                className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full border ${priorityInfo.badgeClass}`}
              >
                Prioridad {priorityInfo.label}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 leading-tight">
              {project.name}
            </h2>

            {/* Quick Status Selector & Links */}
            <div className="flex items-center gap-2 flex-wrap pt-1">
              <select
                aria-label="Cambiar estado del proyecto"
                value={project.status}
                onChange={(e) => onStatusChange(project.id, e.target.value as ProjectStatus)}
                className="bg-[#09090b] border border-[#272734] rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-200 focus:outline-none focus:border-violet-500"
              >
                {(Object.keys(STATUS_META) as ProjectStatus[]).map((key) => (
                  <option key={key} value={key}>
                    Estado: {STATUS_META[key].label}
                  </option>
                ))}
              </select>

              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#09090b] border border-[#272734] hover:border-zinc-500 text-zinc-200"
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  GitHub
                </a>
              )}

              {project.live_url && (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-950/60 border border-emerald-500/40 hover:border-emerald-400 text-emerald-200"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                  App Desplegada
                </a>
              )}

              {project.gemini_chat_url && (
                <a
                  href={project.gemini_chat_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-violet-950/70 border border-violet-500/40 hover:border-violet-400 text-violet-200"
                >
                  <Sparkles className="w-3.5 h-3.5 text-violet-400" />
                  Chat de Gemini
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEditProject(project)}
              title="Editar datos del proyecto"
              className="p-2 rounded-lg text-zinc-400 hover:text-violet-300 hover:bg-violet-500/10"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteProject(project)}
              title="Eliminar proyecto"
              className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle"
              className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Stack */}
          {project.stack.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md bg-[#09090b] border border-[#272734] text-violet-300 font-mono text-xs"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Subtasks Checklist */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-violet-400" />
                Checklist de Subtareas
              </h3>
              <span className="text-xs font-mono text-violet-300">
                {completedTasks}/{totalTasks} completadas ({progress}%)
              </span>
            </div>

            <div className="h-2 w-full rounded-full bg-[#09090b] border border-[#272734] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Add Subtask Form */}
            <form onSubmit={handleAddTask} className="flex gap-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Añadir nueva subtarea..."
                className="bd-input py-2 flex-1"
              />
              <button
                type="submit"
                disabled={addingTask || !newTaskTitle.trim()}
                className="bd-btn-primary px-3.5 py-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Añadir</span>
              </button>
            </form>

            {/* Subtask List */}
            {project.subtasks.length === 0 ? (
              <p className="text-xs text-zinc-500 italic py-2">
                Aún no hay subtareas. Agrega la primera para medir el progreso automáticamente.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {project.subtasks.map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#09090b] border border-[#272734] hover:border-zinc-700 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleSubtask(task)}
                      className="flex items-center gap-2.5 text-left flex-1 min-w-0"
                    >
                      {task.is_completed ? (
                        <CheckSquare className="w-4 h-4 text-violet-400 shrink-0" />
                      ) : (
                        <Square className="w-4 h-4 text-zinc-500 shrink-0" />
                      )}
                      <span
                        className={`text-sm break-words ${
                          task.is_completed ? 'line-through text-zinc-500' : 'text-zinc-200'
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubtask(task)}
                      title="Eliminar subtarea"
                      className="p-1 rounded text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Notes / Prompt Base Editor */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-fuchsia-400" />
                Notas / Prompt Base
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  disabled={!notes.trim()}
                  className="bd-btn-secondary px-2.5 py-1.5 text-xs"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-violet-400" />
                      <span>Copiar prompt</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={savingNotes || !notesDirty}
                  className="bd-btn-primary px-3 py-1.5 text-xs"
                >
                  {savedNotesFeedback ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardado</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingNotes ? 'Guardando...' : 'Guardar notas'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <textarea
              rows={7}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Escribe aquí el prompt base para Gemini/Antigravity, notas de arquitectura, endpoints o ideas..."
              className="bd-input font-mono text-xs sm:text-sm leading-relaxed resize-y"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
