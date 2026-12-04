export type ProjectStatus = 'idea' | 'prompt_ready' | 'in_progress' | 'deployed';
export type ProjectPriority = 'high' | 'medium' | 'low';

export interface Subtask {
  id: string;
  project_id: string;
  user_id: string;
  title: string;
  is_completed: boolean;
  position: number;
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  category: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  stack: string[];
  github_url: string | null;
  live_url: string | null;
  gemini_chat_url: string | null;
  notes_prompt: string;
  created_at: string;
  updated_at: string;
  subtasks: Subtask[];
}

export interface ProjectFormValues {
  name: string;
  category: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  stack: string[];
  github_url: string;
  live_url: string;
  gemini_chat_url: string;
  notes_prompt: string;
}

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; shortLabel: string; badgeClass: string; dotClass: string }
> = {
  idea: {
    label: 'Idea',
    shortLabel: 'Idea',
    badgeClass: 'bg-zinc-800/90 text-zinc-200 border-zinc-600/80',
    dotClass: 'bg-zinc-400',
  },
  prompt_ready: {
    label: 'Prompt listo',
    shortLabel: 'Prompt',
    badgeClass: 'bg-fuchsia-950/80 text-fuchsia-200 border-fuchsia-500/50',
    dotClass: 'bg-fuchsia-400',
  },
  in_progress: {
    label: 'En desarrollo',
    shortLabel: 'En curso',
    badgeClass: 'bg-violet-950/80 text-violet-200 border-violet-500/60',
    dotClass: 'bg-violet-400',
  },
  deployed: {
    label: 'Desplegada',
    shortLabel: 'Live',
    badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-500/60',
    dotClass: 'bg-emerald-400',
  },
};

export const PRIORITY_META: Record<
  ProjectPriority,
  { label: string; badgeClass: string; order: number }
> = {
  high: {
    label: 'Alta',
    badgeClass: 'bg-rose-950/80 text-rose-200 border-rose-500/60',
    order: 0,
  },
  medium: {
    label: 'Media',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-500/60',
    order: 1,
  },
  low: {
    label: 'Baja',
    badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-500/50',
    order: 2,
  },
};

export const DEFAULT_CATEGORIES = [
  'Utilidades y Redes',
  'Productividad',
  'Juegos',
  'Ciberseguridad',
  'IA y Automatización',
  'Web / SaaS',
  'General',
];
