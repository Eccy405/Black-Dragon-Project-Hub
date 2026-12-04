import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  CheckCircle2,
  CheckSquare,
  Circle,
  Copy,
  ExternalLink,
  FileText,
  FolderGit2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import {
  PRIORITY_META,
  PRIORITY_ORDER,
  STATUS_META,
  STATUS_ORDER,
  type Project,
  type ProjectPriority,
  type ProjectStatus,
  type Subtask,
} from '../types/database';
import { copyTextToClipboard } from '../utils/buildAiContext';
import { buildProjectAiContext } from '../utils/buildProjectAiContext';

interface ProjectDetailModalProps {
  project: Project;
  onClose: () => void;
  onEditProject: (project: Project) => void;
  onDeleteProject: (project: Project) => void;
  onStatusChange: (projectId: string, status: ProjectStatus) => Promise<void>;
  onPriorityChange: (projectId: string, priority: ProjectPriority) => Promise<void>;
  onSaveDescription: (projectId: string, description: string) => Promise<void>;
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
  onPriorityChange,
  onSaveDescription,
  onSaveNotes,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: ProjectDetailModalProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  const [activeTab, setActiveTab] = useState<'description' | 'prompt'>('description');
  const [description, setDescription] = useState(project.description);
  const [savingDescription, setSavingDescription] = useState(false);
  const [savedDescriptionFeedback, setSavedDescriptionFeedback] = useState(false);

  const [notes, setNotes] = useState(project.notes_prompt);
  const [savingNotes, setSavingNotes] = useState(false);
  const [savedNotesFeedback, setSavedNotesFeedback] = useState(false);

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedProjectAi, setCopiedProjectAi] = useState(false);
  const aiCopyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (aiCopyTimerRef.current !== null) {
        window.clearTimeout(aiCopyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setDescription(project.description);
  }, [project.id, project.description]);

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

  const statusInfo = STATUS_META[project.status];
  const totalTasks = project.subtasks.length;
  const completedTasks = project.subtasks.filter((t) => t.is_completed).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const isComplete = totalTasks > 0 && progress === 100;

  const descriptionDirty = description !== project.description;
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

  async function handleSaveDescription() {
    setSavingDescription(true);
    try {
      await onSaveDescription(project.id, description);
      setSavedDescriptionFeedback(true);
      setTimeout(() => setSavedDescriptionFeedback(false), 1800);
    } finally {
      setSavingDescription(false);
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
    const ok = await copyTextToClipboard(notes);
    if (ok) {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 1800);
    }
  }

  async function handleCopyProjectForAi() {
    const context = buildProjectAiContext(project, description, notes);
    const ok = await copyTextToClipboard(context);
    if (!ok) return;

    setCopiedProjectAi(true);
    if (aiCopyTimerRef.current !== null) {
      window.clearTimeout(aiCopyTimerRef.current);
    }
    aiCopyTimerRef.current = window.setTimeout(() => {
      setCopiedProjectAi(false);
    }, 2000);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl bg-gradient-to-b from-[#161620] to-[#101016] border border-white/10 rounded-2xl shadow-2xl shadow-black/80 overflow-hidden my-auto max-h-[92vh] flex flex-col relative"
      >
        {/* Top Status Accent Bar */}
        <div
          className={`h-[3px] w-full bg-gradient-to-r ${statusInfo.accentBarClass} shrink-0`}
        />

        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-white/10 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-2.5 flex-1">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-violet-400">
              {project.category}
            </span>

            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 leading-tight">
              {project.name}
            </h2>

            {/* Smart Direct Links + Copy Project for AI */}
            <div className="flex items-center gap-2 flex-wrap pt-0.5">
              {project.github_url ? (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] border border-white/15 hover:border-zinc-300/60 hover:bg-white/[0.11] text-zinc-100 transition-colors"
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  GitHub
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/5 text-zinc-500 opacity-35 cursor-not-allowed">
                  <FolderGit2 className="w-3.5 h-3.5" />
                  GitHub
                </span>
              )}

              {project.live_url ? (
                <a
                  href={project.live_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/15 border border-emerald-400/45 hover:border-emerald-300 hover:bg-emerald-500/25 text-emerald-200 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-300" />
                  App Desplegada
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/5 text-zinc-500 opacity-35 cursor-not-allowed">
                  <ExternalLink className="w-3.5 h-3.5" />
                  App Desplegada
                </span>
              )}

              {project.gemini_chat_url ? (
                <a
                  href={project.gemini_chat_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-violet-500/15 border border-violet-400/45 hover:border-violet-300 hover:bg-violet-500/25 text-violet-200 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                  Chat de Gemini
                </a>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/5 text-zinc-500 opacity-35 cursor-not-allowed">
                  <Sparkles className="w-3.5 h-3.5" />
                  Chat de Gemini
                </span>
              )}

              <button
                type="button"
                onClick={handleCopyProjectForAi}
                title="Copiar ficha completa del proyecto, subtareas, descripción y prompt base listo para Gemini o Antigravity"
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium px-3 py-1.5 transition-all active:scale-95 ${
                  copiedProjectAi
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                    : 'bg-violet-500/15 hover:bg-violet-500/25 border-violet-500/50 hover:border-violet-400 text-violet-100'
                }`}
              >
                {copiedProjectAi ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>¡Contexto copiado!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                    <span>Copiar para IA</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onEditProject(project)}
              title="Editar datos del proyecto"
              className="p-2 rounded-lg text-zinc-400 hover:text-violet-300 hover:bg-violet-500/10 transition-colors"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteProject(project)}
              title="Eliminar proyecto"
              className="p-2 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar detalle"
              className="p-2 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
          {/* Interactive Segmented Pill Controls: Status & Priority */}
          <section className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 rounded-xl bg-black/30 border border-white/[0.07]">
            <div className="md:col-span-7 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Estado del Proyecto
              </p>
              <div className="flex flex-wrap gap-1.5">
                {STATUS_ORDER.map((statusKey) => {
                  const meta = STATUS_META[statusKey];
                  const isActive = project.status === statusKey;
                  return (
                    <button
                      key={statusKey}
                      type="button"
                      onClick={() => {
                        if (!isActive) onStatusChange(project.id, statusKey);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer active:scale-95 ${
                        isActive
                          ? meta.activePillClass
                          : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-zinc-200 hover:border-white/20 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? meta.dotClass : 'bg-zinc-600'
                        }`}
                      />
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-5 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Prioridad
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRIORITY_ORDER.map((prioKey) => {
                  const meta = PRIORITY_META[prioKey];
                  const isActive = project.priority === prioKey;
                  return (
                    <button
                      key={prioKey}
                      type="button"
                      onClick={() => {
                        if (!isActive) onPriorityChange(project.id, prioKey);
                      }}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer active:scale-95 ${
                        isActive
                          ? meta.activePillClass
                          : 'bg-white/[0.03] border-white/10 text-zinc-400 hover:text-zinc-200 hover:border-white/20 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? meta.dotClass : 'bg-zinc-600'
                        }`}
                      />
                      <span>{meta.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Stack */}
          {project.stack.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-violet-300 font-mono text-xs"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          {/* Subtasks Checklist */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
                <CheckSquare
                  className={`w-4 h-4 ${isComplete ? 'text-emerald-400' : 'text-violet-400'}`}
                />
                Checklist de Subtareas
              </h3>
              <span
                className={`text-xs font-mono font-semibold ${
                  isComplete ? 'text-emerald-300' : 'text-violet-300'
                }`}
              >
                {completedTasks}/{totalTasks} completadas ({progress}%)
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-black/60 border border-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 bg-gradient-to-r ${
                  isComplete
                    ? 'from-emerald-500 to-teal-400'
                    : 'from-violet-500 via-purple-500 to-fuchsia-500'
                }`}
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
                className="bd-input py-2.5 flex-1"
              />
              <button
                type="submit"
                disabled={addingTask || !newTaskTitle.trim()}
                className="bd-btn-primary px-4 py-2.5 shrink-0"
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
              <ul className="space-y-2">
                {project.subtasks.map((task) => (
                  <li
                    key={task.id}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition-colors ${
                      task.is_completed
                        ? 'bg-emerald-950/15 border-emerald-500/20'
                        : 'bg-black/35 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleSubtask(task)}
                      className="flex items-center gap-3 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      {task.is_completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-500 hover:text-violet-400 shrink-0 transition-colors" />
                      )}
                      <span
                        className={`text-sm break-words transition-colors ${
                          task.is_completed
                            ? 'line-through decoration-emerald-500/60 text-zinc-500'
                            : 'text-zinc-100'
                        }`}
                      >
                        {task.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSubtask(task)}
                      title="Eliminar subtarea"
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 shrink-0 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Separated Tabs: Descripción vs Prompt Base */}
          <section className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              {/* 1-click Tab Switcher */}
              <div className="inline-flex items-center p-1 rounded-xl bg-black/50 border border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveTab('description')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'description'
                      ? 'bg-white/10 text-zinc-100 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 text-sky-400" />
                  <span>Descripción</span>
                  {descriptionDirty && (
                    <span
                      title="Cambios sin guardar"
                      className="w-1.5 h-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('prompt')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'prompt'
                      ? 'bg-violet-500/20 text-violet-100 border border-violet-500/40 shadow-sm'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5 text-fuchsia-400" />
                  <span>Prompt Base</span>
                  {notesDirty && (
                    <span
                      title="Cambios sin guardar"
                      className="w-1.5 h-1.5 rounded-full bg-amber-400"
                    />
                  )}
                </button>
              </div>

              {/* Contextual Action Buttons */}
              {activeTab === 'description' ? (
                <button
                  type="button"
                  onClick={handleSaveDescription}
                  disabled={savingDescription || (!descriptionDirty && !savedDescriptionFeedback)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium px-3.5 py-1.5 transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                    savedDescriptionFeedback
                      ? 'bg-emerald-600 text-white'
                      : 'bg-gradient-to-b from-violet-500 to-violet-600 hover:from-violet-400 hover:to-violet-500 text-white'
                  }`}
                >
                  {savedDescriptionFeedback ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardado</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingDescription ? 'Guardando...' : 'Guardar descripción'}</span>
                    </>
                  )}
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    disabled={!notes.trim()}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg border text-xs font-medium px-3 py-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                      copiedPrompt
                        ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                        : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10 hover:border-white/20 text-zinc-200'
                    }`}
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span>¡Copiado!</span>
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
                    disabled={savingNotes || (!notesDirty && !savedNotesFeedback)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-medium px-3.5 py-1.5 transition-all disabled:opacity-45 disabled:cursor-not-allowed ${
                      savedNotesFeedback
                        ? 'bg-emerald-600 text-white'
                        : 'bg-gradient-to-b from-violet-500 to-violet-600 hover:from-violet-400 hover:to-violet-500 text-white'
                    }`}
                  >
                    {savedNotesFeedback ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Guardado</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingNotes ? 'Guardando...' : 'Guardar prompt'}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'description' ? (
              <textarea
                rows={6}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe qué hace el proyecto, sus mecánicas, objetivos y notas funcionales..."
                className="bd-input text-sm leading-relaxed resize-y"
              />
            ) : (
              <textarea
                rows={7}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Escribe o pega aquí el prompt técnico base para Antigravity / Gemini..."
                className="w-full bg-[#09090b] border border-violet-500/25 rounded-lg px-3.5 py-3 font-mono text-xs sm:text-sm text-zinc-200 placeholder-zinc-600 leading-relaxed resize-y focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/40 transition-colors"
              />
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
