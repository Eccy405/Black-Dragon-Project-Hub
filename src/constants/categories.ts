export const PROJECT_CATEGORIES = [
  'Utilidades y Redes',
  'Ciberseguridad',
  'Multimedia y Streaming',
  'Productividad y Gestión',
  'Juegos y Simuladores',
  'Sistemas Empresariales / TI',
  'Automatización y Scripts',
  'IA y Agentes',
  'Móvil y PWA',
] as const;

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];
