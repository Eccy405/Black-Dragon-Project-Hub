import { PRIORITY_META, STATUS_META, type Project } from '../types/database';

function summarizeNote(note: string, maxLength = 120): string | null {
  const cleaned = note.replace(/\s+/g, ' ').trim();
  if (!cleaned) return null;
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

export function buildAiContext(projects: Project[]): string {
  const total = projects.length;
  const lines: string[] = [
    `Este es mi portafolio y backlog actual en Black Dragon Project Hub (Total: ${total} ${total === 1 ? 'proyecto' : 'proyectos'}).`,
    'Analiza lo que ya tengo y recomiéndame entre 3 y 5 ideas nuevas de aplicaciones que complementen mi ecosistema sin repetir funcionalidades existentes. Para cada idea incluye: nombre, categoría, problema que resuelve y stack sugerido.',
    '',
    '### Mis proyectos actuales:',
  ];

  for (const project of projects) {
    const statusLabel = STATUS_META[project.status]?.label ?? project.status;
    const priorityLabel = PRIORITY_META[project.priority]?.label ?? project.priority;
    const stackText = project.stack.length > 0 ? project.stack.join(', ') : 'Sin definir';
    const totalTasks = project.subtasks.length;
    const completedTasks = project.subtasks.filter((t) => t.is_completed).length;

    lines.push(
      `- **${project.name}** | Categoría: ${project.category} | Estado: ${statusLabel} | Prioridad: ${priorityLabel} | Stack: ${stackText} | Avance: ${completedTasks}/${totalTasks} subtareas`,
    );

    const summary = summarizeNote(project.notes_prompt, 120);
    if (summary) {
      lines.push(`  Resumen: ${summary}`);
    }
  }

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
