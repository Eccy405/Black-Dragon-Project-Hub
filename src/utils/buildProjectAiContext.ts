import { PRIORITY_META, STATUS_META, type Project } from '../types/database';

export function buildProjectAiContext(
  project: Project,
  currentDescription?: string,
  currentNotesPrompt?: string,
): string {
  const statusLabel = STATUS_META[project.status]?.label ?? project.status;
  const priorityLabel = PRIORITY_META[project.priority]?.label ?? project.priority;
  const stackText = project.stack.length > 0 ? project.stack.join(', ') : 'Por definir';

  const totalTasks = project.subtasks.length;
  const completedTasks = project.subtasks.filter((t) => t.is_completed).length;
  const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const links: string[] = [];
  if (project.github_url?.trim()) {
    links.push(`GitHub: ${project.github_url.trim()}`);
  }
  if (project.live_url?.trim()) {
    links.push(`Producción: ${project.live_url.trim()}`);
  }
  if (project.gemini_chat_url?.trim()) {
    links.push(`Chat de Gemini: ${project.gemini_chat_url.trim()}`);
  }

  const lines: string[] = [
    'Actúa como un Desarrollador Full-Stack Senior. Vamos a trabajar en este proyecto de mi ecosistema Black Dragon. Aquí tienes toda su ficha técnica, avances y notas actuales:',
    '',
    `# ${project.name}`,
    `- **Categoría:** ${project.category}`,
    `- **Estado actual:** ${statusLabel}`,
    `- **Prioridad:** ${priorityLabel}`,
    `- **Stack tecnológico:** ${stackText}`,
    `- **Progreso:** ${completedTasks}/${totalTasks} subtareas (${progress}%)`,
  ];

  if (links.length > 0) {
    lines.push(`- **Enlaces:** ${links.join(' | ')}`);
  }

  lines.push('', '## Checklist de Subtareas');
  if (totalTasks === 0) {
    lines.push('Sin subtareas registradas aún.');
  } else {
    for (const task of project.subtasks) {
      lines.push(`- [${task.is_completed ? 'x' : ' '}] ${task.title}`);
    }
  }

  const resolvedDescription = (currentDescription ?? project.description).trim();
  lines.push('', '## Descripción del Proyecto');
  lines.push(resolvedDescription || 'Sin descripción registrada.');

  const resolvedPrompt = (currentNotesPrompt ?? project.notes_prompt).trim();
  lines.push('', '## Prompt Base');
  lines.push(resolvedPrompt || 'Sin prompt base registrado.');

  lines.push(
    '',
    '---',
    'Con base en esta información y las subtareas pendientes, ayúdame a planificar o ejecutar el siguiente paso.',
  );

  return lines.join('\n');
}
