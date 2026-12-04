import { PRIORITY_META, STATUS_META, type Project } from '../types/database';

function getDateStamp(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportProjectsToJson(projects: Project[]) {
  const payload = {
    exported_at: new Date().toISOString(),
    app: 'Black Dragon Project Hub',
    total_projects: projects.length,
    projects,
  };
  triggerDownload(
    `black-dragon-backup-${getDateStamp()}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
  );
}

export function exportProjectsToMarkdown(projects: Project[]) {
  const lines: string[] = [
    '# Black Dragon Project Hub — Respaldo de Proyectos',
    '',
    `> Exportado el ${new Date().toLocaleString('es-ES')} · Total: **${projects.length}** proyecto(s)`,
    '',
    '---',
    '',
  ];

  for (const project of projects) {
    const statusLabel = STATUS_META[project.status]?.label ?? project.status;
    const priorityLabel = PRIORITY_META[project.priority]?.label ?? project.priority;
    const totalTasks = project.subtasks.length;
    const doneTasks = project.subtasks.filter((t) => t.is_completed).length;
    const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    lines.push(`## ${project.name}`);
    lines.push('');
    lines.push(`- **Categoría:** ${project.category}`);
    lines.push(`- **Estado:** ${statusLabel}`);
    lines.push(`- **Prioridad:** ${priorityLabel}`);
    if (project.stack.length > 0) {
      lines.push(`- **Stack:** ${project.stack.map((s) => `\`${s}\``).join(', ')}`);
    }
    if (project.github_url) {
      lines.push(`- **GitHub:** ${project.github_url}`);
    }
    if (project.live_url) {
      lines.push(`- **App Desplegada:** ${project.live_url}`);
    }
    if (project.gemini_chat_url) {
      lines.push(`- **Chat de Gemini:** ${project.gemini_chat_url}`);
    }

    if (totalTasks > 0) {
      lines.push('');
      lines.push(`### Subtareas (${doneTasks}/${totalTasks} — ${pct}%)`);
      lines.push('');
      for (const task of project.subtasks) {
        lines.push(`- [${task.is_completed ? 'x' : ' '}] ${task.title}`);
      }
    }

    if (project.description.trim()) {
      lines.push('');
      lines.push('### Descripción del Proyecto');
      lines.push('');
      lines.push(project.description.trim());
    }

    if (project.notes_prompt.trim()) {
      lines.push('');
      lines.push('### Prompt Base');
      lines.push('');
      lines.push('```text');
      lines.push(project.notes_prompt.trim());
      lines.push('```');
    }

    lines.push('');
    lines.push('---');
    lines.push('');
  }

  triggerDownload(
    `black-dragon-backup-${getDateStamp()}.md`,
    lines.join('\n'),
    'text/markdown;charset=utf-8',
  );
}
