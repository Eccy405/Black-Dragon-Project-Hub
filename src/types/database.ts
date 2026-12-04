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
  description: string;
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
  description: string;
  notes_prompt: string;
}

export const STATUS_ORDER: ProjectStatus[] = [
  'idea',
  'prompt_ready',
  'in_progress',
  'deployed',
];

export const PRIORITY_ORDER: ProjectPriority[] = ['low', 'medium', 'high'];

export function getNextStatus(current: ProjectStatus): ProjectStatus {
  const idx = STATUS_ORDER.indexOf(current);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
}

export function getNextPriority(current: ProjectPriority): ProjectPriority {
  const idx = PRIORITY_ORDER.indexOf(current);
  return PRIORITY_ORDER[(idx + 1) % PRIORITY_ORDER.length];
}

export const STATUS_META: Record<
  ProjectStatus,
  {
    label: string;
    shortLabel: string;
    badgeClass: string;
    activePillClass: string;
    dotClass: string;
    accentBarClass: string;
  }
> = {
  idea: {
    label: 'Idea',
    shortLabel: 'Idea',
    badgeClass:
      'bg-zinc-800/80 text-zinc-200 border-zinc-500/40 hover:border-violet-400/60 hover:bg-zinc-800',
    activePillClass:
      'bg-zinc-800 text-zinc-100 border-zinc-400/60 shadow-sm shadow-zinc-950/60',
    dotClass: 'bg-zinc-400',
    accentBarClass: 'from-zinc-500 via-zinc-400/80 to-violet-500/60',
  },
  prompt_ready: {
    label: 'Prompt Listo',
    shortLabel: 'Prompt',
    badgeClass:
      'bg-sky-950/70 text-sky-200 border-sky-500/45 hover:border-sky-400 hover:bg-sky-900/60',
    activePillClass:
      'bg-sky-500/20 text-sky-200 border-sky-400/70 shadow-sm shadow-sky-950/50',
    dotClass: 'bg-sky-400',
    accentBarClass: 'from-sky-500 via-blue-500 to-cyan-400',
  },
  in_progress: {
    label: 'En Desarrollo',
    shortLabel: 'En curso',
    badgeClass:
      'bg-violet-950/80 text-violet-200 border-violet-500/55 hover:border-violet-400 hover:bg-violet-900/60',
    activePillClass:
      'bg-violet-500/25 text-violet-100 border-violet-400/80 shadow-sm shadow-violet-950/60',
    dotClass: 'bg-violet-400',
    accentBarClass: 'from-violet-600 via-purple-500 to-fuchsia-500',
  },
  deployed: {
    label: 'Desplegada',
    shortLabel: 'Live',
    badgeClass:
      'bg-emerald-950/75 text-emerald-200 border-emerald-500/55 hover:border-emerald-400 hover:bg-emerald-900/60',
    activePillClass:
      'bg-emerald-500/20 text-emerald-200 border-emerald-400/75 shadow-sm shadow-emerald-950/50',
    dotClass: 'bg-emerald-400',
    accentBarClass: 'from-emerald-500 via-emerald-400 to-teal-400',
  },
};

export const PRIORITY_META: Record<
  ProjectPriority,
  {
    label: string;
    badgeClass: string;
    activePillClass: string;
    dotClass: string;
    order: number;
  }
> = {
  high: {
    label: 'Alta',
    badgeClass:
      'bg-rose-950/80 text-rose-200 border-rose-500/55 hover:border-rose-400 hover:bg-rose-900/60',
    activePillClass:
      'bg-rose-500/20 text-rose-200 border-rose-400/80 shadow-sm shadow-rose-950/60',
    dotClass: 'bg-rose-400',
    order: 0,
  },
  medium: {
    label: 'Media',
    badgeClass:
      'bg-amber-950/80 text-amber-200 border-amber-500/55 hover:border-amber-400 hover:bg-amber-900/60',
    activePillClass:
      'bg-amber-500/20 text-amber-200 border-amber-400/80 shadow-sm shadow-amber-950/60',
    dotClass: 'bg-amber-400',
    order: 1,
  },
  low: {
    label: 'Baja',
    badgeClass:
      'bg-cyan-950/75 text-cyan-200 border-cyan-500/50 hover:border-cyan-400 hover:bg-cyan-900/60',
    activePillClass:
      'bg-cyan-500/20 text-cyan-200 border-cyan-400/75 shadow-sm shadow-cyan-950/60',
    dotClass: 'bg-cyan-400',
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
