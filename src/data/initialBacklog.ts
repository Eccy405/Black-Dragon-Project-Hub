import type { ProjectPriority, ProjectStatus } from '../types/database';

export interface SeedProject {
  name: string;
  category: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  stack: string[];
  notes_prompt: string;
  subtasks: string[];
}

export const INITIAL_BACKLOG: SeedProject[] = [
  {
    name: 'Black Dragon Local Core',
    category: 'Utilidades y Redes',
    status: 'idea',
    priority: 'high',
    stack: ['Node.js', 'TypeScript', 'WebSockets', 'LAN'],
    notes_prompt:
      'Núcleo local ligero para descubrir dispositivos en red LAN, centralizar servicios locales y exponer un panel rápido con estética Black Dragon.',
    subtasks: [
      'Definir arquitectura de descubrimiento en red local (mDNS / WebSockets)',
      'Diseñar API local de estado y salud de servicios',
      'Crear dashboard ligero para PC y móvil en la misma LAN',
    ],
  },
  {
    name: 'Local File Drop & Clipboard Bridge',
    category: 'Utilidades y Redes',
    status: 'idea',
    priority: 'high',
    stack: ['React', 'WebRTC', 'Node.js', 'Tailwind CSS'],
    notes_prompt:
      'Transferencia instantánea de archivos y sincronización de portapapeles entre PC y celular en la red local sin depender de servicios externos ni pérdida de calidad.',
    subtasks: [
      'Implementar emparejamiento rápido mediante código QR en LAN',
      'Soportar envío bidireccional de texto/portapapeles y archivos',
      'Agregar indicador de progreso y limpieza automática de temporales',
    ],
  },
  {
    name: 'Nexo Macro & Desk Companion',
    category: 'Productividad',
    status: 'idea',
    priority: 'medium',
    stack: ['React', 'TypeScript', 'WebSockets', 'PWA'],
    notes_prompt:
      'Convierte el celular o tablet en un Deck de macros personalizable para controlar accesos rápidos, scripts, audio y flujos de trabajo en la PC.',
    subtasks: [
      'Definir formato JSON de perfiles y botones de macro',
      'Crear agente ligero en PC para ejecutar comandos permitidos',
      'Construir interfaz táctil responsive tipo Stream Deck',
    ],
  },
  {
    name: 'Retro Cyber-Cafe Tycoon',
    category: 'Juegos',
    status: 'idea',
    priority: 'medium',
    stack: ['React', 'Canvas', 'TypeScript', 'Tailwind CSS'],
    notes_prompt:
      'Juego de gestión estilo retro donde administras un cyber-café de los 2000s: compra PCs, mejora ancho de banda, atiende clientes y desbloquea torneos LAN.',
    subtasks: [
      'Diseñar bucle principal de economía, clientes y reputación',
      'Implementar sistema de mejoras de hardware y red',
      'Agregar guardado local y eventos aleatorios de torneo',
    ],
  },
  {
    name: 'Code Duel',
    category: 'Juegos',
    status: 'idea',
    priority: 'medium',
    stack: ['React', 'TypeScript', 'Supabase', 'Monaco/CodeMirror'],
    notes_prompt:
      'Duelos rápidos de resolución de retos de programación contra reloj o contra otros jugadores con sistema de puntuación y categorías por lenguaje.',
    subtasks: [
      'Diseñar banco inicial de retos cortos con casos de prueba',
      'Implementar cronómetro, validación segura y puntaje',
      'Agregar tabla de clasificación y modo práctica diaria',
    ],
  },
  {
    name: 'Black Dragon Cyber-Ops (Módulo 3+)',
    category: 'Ciberseguridad',
    status: 'idea',
    priority: 'high',
    stack: ['TypeScript', 'React', 'Networking', 'Security'],
    notes_prompt:
      'Evolución de laboratorio y utilidades educativas de ciberseguridad defensiva: análisis de cabeceras, simuladores de incidentes, checklists de hardening y guías prácticas.',
    subtasks: [
      'Definir temario y herramientas del Módulo 3+',
      'Construir checklist interactivo de auditoría y hardening',
      'Documentar escenarios prácticos y métricas de progreso',
    ],
  },
  {
    name: 'Desk Pet / Tamagotchi Dev',
    category: 'Productividad',
    status: 'idea',
    priority: 'low',
    stack: ['React', 'TypeScript', 'SVG/Pixel Art', 'PWA'],
    notes_prompt:
      'Mascota virtual minimalista que evoluciona según tus sesiones de enfoque Pomodoro, commits diarios y tareas completadas.',
    subtasks: [
      'Crear sprites ligeros y estados de ánimo de la mascota',
      'Integrar temporizador Pomodoro con recompensas de XP',
      'Guardar progreso y racha diaria',
    ],
  },
];
