import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { PROJECT_CATEGORIES } from '../constants/categories';
import {
  PRIORITY_META,
  STATUS_META,
  type Project,
  type ProjectFormValues,
  type ProjectPriority,
  type ProjectStatus,
} from '../types/database';

interface ProjectFormModalProps {
  initialProject: Project | null;
  onClose: () => void;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
}

export function ProjectFormModal({ initialProject, onClose, onSubmit }: ProjectFormModalProps) {
  const [name, setName] = useState(initialProject?.name ?? '');
  const [category, setCategory] = useState(initialProject?.category ?? PROJECT_CATEGORIES[0]);
  const legacyCategory =
    initialProject?.category &&
    !(PROJECT_CATEGORIES as readonly string[]).includes(initialProject.category)
      ? initialProject.category
      : null;
  const [status, setStatus] = useState<ProjectStatus>(initialProject?.status ?? 'idea');
  const [priority, setPriority] = useState<ProjectPriority>(initialProject?.priority ?? 'medium');
  const [stackInput, setStackInput] = useState(initialProject?.stack.join(', ') ?? '');
  const [githubUrl, setGithubUrl] = useState(initialProject?.github_url ?? '');
  const [liveUrl, setLiveUrl] = useState(initialProject?.live_url ?? '');
  const [geminiChatUrl, setGeminiChatUrl] = useState(initialProject?.gemini_chat_url ?? '');
  const [description, setDescription] = useState(initialProject?.description ?? '');
  const [notesPrompt, setNotesPrompt] = useState(initialProject?.notes_prompt ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('El nombre del proyecto es obligatorio.');
      return;
    }

    const parsedStack = stackInput
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        category: category.trim() || PROJECT_CATEGORIES[0],
        status,
        priority,
        stack: parsedStack,
        github_url: githubUrl.trim(),
        live_url: liveUrl.trim(),
        gemini_chat_url: geminiChatUrl.trim(),
        description,
        notes_prompt: notesPrompt,
      });
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message?: unknown }).message)
            : 'No se pudo guardar el proyecto.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#121218] border border-[#272734] rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-[#272734] flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-100">
            {initialProject ? 'Editar Proyecto' : 'Nuevo Proyecto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Nombre del proyecto *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Black Dragon Local Core"
              className="bd-input"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bd-input"
              >
                {legacyCategory && (
                  <option value={legacyCategory}>{legacyCategory} (actual)</option>
                )}
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                className="bd-input"
              >
                {(Object.keys(STATUS_META) as ProjectStatus[]).map((key) => (
                  <option key={key} value={key}>
                    {STATUS_META[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">Prioridad</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                className="bd-input"
              >
                {(Object.keys(PRIORITY_META) as ProjectPriority[]).map((key) => (
                  <option key={key} value={key}>
                    {PRIORITY_META[key].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Stack tecnológico (separado por comas)
            </label>
            <input
              type="text"
              value={stackInput}
              onChange={(e) => setStackInput(e.target.value)}
              placeholder="React, TypeScript, Tailwind CSS, Supabase"
              className="bd-input font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Repositorio GitHub
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="bd-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                App Desplegada
              </label>
              <input
                type="url"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://mi-app.vercel.app"
                className="bd-input text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Chat de Gemini
              </label>
              <input
                type="url"
                value={geminiChatUrl}
                onChange={(e) => setGeminiChatUrl(e.target.value)}
                placeholder="https://gemini.google.com/app/..."
                className="bd-input text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Descripción del proyecto
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Resumen claro de qué hace la app, qué problema resuelve y su objetivo principal..."
              className="bd-input text-sm leading-relaxed resize-y"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">
              Prompt Base (Opcional)
            </label>
            <textarea
              rows={5}
              value={notesPrompt}
              onChange={(e) => setNotesPrompt(e.target.value)}
              placeholder="Pega aquí el prompt técnico para Antigravity / Gemini, arquitectura o instrucciones de generación..."
              className="bd-input bg-[#09090b] font-mono text-xs leading-relaxed resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#272734]">
            <button type="button" onClick={onClose} className="bd-btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={submitting} className="bd-btn-primary">
              {submitting
                ? 'Guardando...'
                : initialProject
                  ? 'Guardar Cambios'
                  : 'Crear Proyecto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
