# AI_MEMORY — Black Dragon Project Hub

Registro cronológico de arquitectura, fases completadas, dependencias, decisiones técnicas y pendientes del proyecto.

---

## [2026-12-04] Fase 1 — Inicialización, Arquitectura Base y Esquema SQL

### Acciones Completadas
- Inicializado repositorio Git local en rama `main` vinculado al remoto `https://github.com/Eccy405/Black-Dragon-Project-Hub.git`.
- Creado `.gitignore` excluyendo `.env`, `.env.local`, `node_modules/`, `dist/` y archivos temporales.
- Creado `.env.example` con las variables vacías `VITE_SUPABASE_URL=` y `VITE_SUPABASE_ANON_KEY=`.
- Configurado proyecto **React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + `@supabase/supabase-js` + `lucide-react`**.
- Creado `supabase/schema.sql` con:
  - Tabla `projects` (`id`, `user_id`, `name`, `category`, `status`, `priority`, `stack`, `github_url`, `live_url`, `gemini_chat_url`, `notes_prompt`, `created_at`, `updated_at`) + trigger automático de `updated_at`.
  - Tabla `subtasks` (`id`, `project_id` FK con `ON DELETE CASCADE`, `user_id`, `title`, `is_completed`, `position`, `created_at`).
  - Políticas RLS estrictas (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) restringidas a `auth.uid() = user_id` en ambas tablas (incluyendo verificación de propiedad del proyecto al insertar subtareas).
  - Publicación idempotente de `projects` y `subtasks` en `supabase_realtime`.
- Creado `README.md` profesional con arquitectura, guía de Supabase y despliegue en Vercel / Cloudflare Pages.

### Decisiones Técnicas
- **Tailwind CSS v3.4:** Seleccionado por su estabilidad en Windows, bajo peso y compatibilidad directa con PostCSS/Vite sin dependencias nativas frágiles.
- **Paleta Black Dragon:** `#09090b` (obsidian), `#121218` (carbon), `#272734` (bordes sutiles), `#8b5cf6` / `#a855f7` (acentos violeta/púrpura).
- **Sin librerías pesadas de animación:** Transiciones CSS nativas de Tailwind para rendimiento fluido en móvil y escritorio 4K.

### Pendientes Inmediatos
- Implementar cliente Supabase, tipos TypeScript y utilidades de exportación JSON/Markdown.
- Construir pantalla de autenticación, tablero dual (Tarjetas/Lista), modal de detalle con subtareas y editor de Prompt Base, carga de Backlog Inicial y filtros.
- Verificar compilación (`npm run build`) y realizar primer commit/push.

---

## [2026-12-04] Fase 2 — Implementación Completa del Frontend, Sincronización Realtime y Build Verificado

### Acciones Completadas
- Implementado cliente Supabase (`src/lib/supabase.ts`) con detección segura de variables de entorno (`isSupabaseConfigured`) y manejo de sesión persistente.
- Implementada pantalla de autenticación (`src/components/AuthScreen.tsx`) con inicio de sesión y registro por correo/contraseña en estética Black Dragon, además de guía de configuración si faltan las variables de entorno.
- Implementado tablero completo en `src/App.tsx` con:
  - Barra superior (`Header.tsx`) con acceso a exportación JSON/Markdown, creación de proyectos y cierre de sesión.
  - Resumen superior (`StatsBar.tsx`) con contadores de Total, En Desarrollo, Desplegadas y % global de subtareas.
  - Filtros combinables (`FilterBar.tsx`) por texto, estado, categoría, prioridad y selector de Vista Tarjetas / Vista Lista persistido en `localStorage`.
  - Tarjetas y filas (`ProjectCard.tsx`) con accesos directos a **GitHub**, **App Desplegada** y **Chat de Gemini** (`gemini_chat_url`), stack y progreso de subtareas.
  - Modal de detalle (`ProjectDetailModal.tsx`) con checklist de subtareas (crear, marcar, eliminar), barra de progreso automática (`% completado`), cambio rápido de estado y editor de **Notas / Prompt Base** con botón **"Copiar prompt"**.
  - Modal CRUD (`ProjectFormModal.tsx`) para crear y editar proyectos.
  - Estado vacío (`EmptyBacklogState.tsx`) con botón **"Cargar Backlog Inicial"** que inserta las 7 ideas iniciales y sus subtareas base en Supabase (`src/data/initialBacklog.ts`).
  - Exportación bajo demanda a JSON y Markdown (`src/lib/exportUtils.ts`).
  - Suscripción a **Supabase Realtime** (`postgres_changes`) en `projects` y `subtasks` filtrada por `user_id`.

### Verificación
- `npm run build` (`tsc && vite build`) ejecutado sin errores ni advertencias (`dist/` generado en 2.91s; sin necesidad de `@rollup/wasm-node` ya que Rollup compiló de forma nativa en Windows).

### Pendientes para el Usuario
- Ejecutar `supabase/schema.sql` en el SQL Editor de su proyecto Supabase.
- Crear `.env.local` (o configurar variables en Vercel / Cloudflare Pages) con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

---

## [2026-12-04] Fase 2.1 — Mejora en diagnóstico de errores de Supabase PostgREST

### Acciones Completadas
- Agregada función `getErrorMessage` en `src/App.tsx` (y extracción de `message` en `src/components/ProjectFormModal.tsx`) porque los objetos `PostgrestError` de Supabase no heredan de `Error` (`err instanceof Error` devolvía `false` y mostraba el mensaje genérico `"Error al cargar proyectos."`).
- Ahora el banner muestra el código, mensaje, detalles y sugerencia exacta devuelta por Supabase/PostgREST.

---

## [2026-12-04] Fase 3 — Eliminación del Backlog Precargado (Seed) y Estado Vacío Limpio

### Acciones Completadas
- Eliminado archivo seed `src/data/initialBacklog.ts` (y carpeta vacía `src/data/`) con los proyectos de ejemplo precargados.
- Eliminado `src/components/EmptyBacklogState.tsx` y creado `src/components/EmptyProjectsState.tsx` con un estado vacío limpio y botón principal **"+ Crear Proyecto"** sin mencionar ni ofrecer plantillas o ejemplos precargados.
- Limpiado `src/App.tsx`: eliminados import de `INITIAL_BACKLOG`, estado `loadingBacklog` y función `handleLoadInitialBacklog`.
- Actualizado `README.md` para reflejar la estructura actual sin backlog precargado.

### Archivos Modificados / Eliminados
- Eliminados: `src/data/initialBacklog.ts`, `src/components/EmptyBacklogState.tsx`
- Creado: `src/components/EmptyProjectsState.tsx`
- Modificados: `src/App.tsx`, `README.md`, `AI_MEMORY.md`

### Verificación
- `npm run build` (`tsc && vite build`) ejecutado sin errores ni variables sin usar.

---

## [2026-12-04] Fase 4 — Mejora Visual Black Dragon Pro e Interacción en 1 Clic

### Acciones Completadas
- **Cambio de Estado y Prioridad en 1 clic desde el tablero:**
  - Agregados helpers `STATUS_ORDER`, `PRIORITY_ORDER`, `getNextStatus` y `getNextPriority` en `src/types/database.ts`, además de paletas diferenciadas por estado (gris/violeta, azul cielo, púrpura vibrante, esmeralda) y prioridad (cian, ámbar, rosa neón).
  - En `src/components/ProjectCard.tsx` (vista Tarjetas y vista Lista), los badges de Estado y Prioridad son ahora botones interactivos reales con `e.stopPropagation()`, icono discreto de ciclo (`RefreshCw`), `cursor-pointer`, tooltips informativos y feedback táctil (`active:scale-95`).
  - En `src/App.tsx`, implementadas actualizaciones optimistas (`handleStatusChange`, `handlePriorityChange`, `handleCycleStatus`, `handleCyclePriority`) con reversión automática y aviso en caso de error de Supabase, actualizando al instante los contadores de `StatsBar.tsx`.
- **Estética Black Dragon Pro:**
  - Actualizado `src/index.css` y `src/components/StatsBar.tsx` con fondo radial sutil (`.bd-surface`), tarjetas con degradado oscuro y bordes `border-white/10`, hover con brillo violeta y línea de acento superior/lateral dinámica según el estado de cada proyecto.
  - Barra de progreso con degradado violeta-fucsia que cambia a verde esmeralda al completar el 100%.
  - Enlaces inteligentes (GitHub / Live / Gemini) con contraste claro entre activos y vacíos (`opacity-35`).
- **Rediseño del Modal de Detalle (`src/components/ProjectDetailModal.tsx`):**
  - Reemplazado el `<select>` nativo de Estado y la etiqueta fija de Prioridad por controles segmentados (pill buttons) de 1 clic.
  - Mejorado el estilo de subtareas completadas (`CheckCircle2` esmeralda + tachado sutil) y feedback visual (`¡Copiado!` / `Guardado`) en el editor de Prompt Base.

### Archivos Modificados
- `src/types/database.ts`
- `src/index.css`
- `src/components/StatsBar.tsx`
- `src/components/ProjectCard.tsx`
- `src/components/ProjectDetailModal.tsx`
- `src/App.tsx`
- `AI_MEMORY.md`

---

## [2026-12-04] Fase 5 — Botón "Copiar contexto para IA" en Header

### Acciones Completadas
- Creado `src/utils/buildAiContext.ts` con:
  - `buildAiContext(projects)`: genera un prompt en Markdown limpio con el inventario completo de proyectos en memoria (categoría, estado, prioridad, stack, avance de subtareas y resumen corto de hasta 120 caracteres si tiene notas) listo para pegar en Gemini.
  - `copyTextToClipboard(text)`: utiliza `navigator.clipboard.writeText()` con fallback seguro mediante `textarea` temporal.
- Agregado el botón **"Copiar contexto IA"** (icono `Sparkles`, borde `border-violet-500/40`, `hover:bg-violet-500/15`, compacto en móvil, deshabilitado si no hay proyectos y feedback **"¡Copiado!"** durante 2 segundos) en `src/components/Header.tsx`.
- Conectado en `src/App.tsx` pasando la lista completa `projects`.

### Archivos Creados / Modificados
- Creado: `src/utils/buildAiContext.ts`
- Modificados: `src/components/Header.tsx`, `src/App.tsx`, `AI_MEMORY.md`

---

## [2026-12-04] Fase 6 — Botón "Copiar para IA" en Modal de Detalle de Proyecto

### Acciones Completadas
- Creado `src/utils/buildProjectAiContext.ts` con la función `buildProjectAiContext(project, currentNotes)` que genera la ficha técnica completa del proyecto en Markdown (categoría, estado, prioridad, stack, progreso de subtareas, enlaces guardados, checklist `[x]`/`[ ]` y el contenido actual del editor de notas incluso sin guardar) lista para pegar en Gemini o Antigravity.
- Agregado el botón **"Copiar para IA"** en `src/components/ProjectDetailModal.tsx` junto a **"Copiar prompt"** y **"Guardar notas"**, diferenciado con estilo Black Dragon (`border-violet-500/50`, `bg-violet-500/15`, icono `Sparkles`) y feedback temporal **"¡Contexto copiado!"** durante 2 segundos.
- Unificado el copiado al portapapeles en el modal reutilizando `copyTextToClipboard` (con `navigator.clipboard.writeText()` + fallback seguro por `textarea` temporal).

### Archivos Creados / Modificados
- Creado: `src/utils/buildProjectAiContext.ts`
- Modificados: `src/components/ProjectDetailModal.tsx`, `AI_MEMORY.md`

---

## [2026-12-04] Fase 7 — Separación de `description` y `notes_prompt` (Prompt Base)

### Acciones Completadas
- **Base de Datos y Tipos:**
  - Actualizado `supabase/schema.sql` añadiendo `description text not null default ''` (con migración idempotente `alter table ... add column if not exists`) y permisos explícitos `GRANT` para el rol `authenticated`.
  - Actualizados `Project` y `ProjectFormValues` en `src/types/database.ts` con `description: string` independiente de `notes_prompt: string`.
- **Interfaz Separada:**
  - `src/components/ProjectCard.tsx`: las tarjetas ahora muestran exclusivamente `project.description` recortada a 2 líneas (o `"Sin descripción"` en texto discreto si está vacía), sin mezclar el contenido del prompt.
  - `src/components/ProjectFormModal.tsx`: separados los campos **Descripción del proyecto** (resumen funcional) y **Prompt Base (Opcional)** (`font-mono`, fondo `#09090b`).
  - `src/components/ProjectDetailModal.tsx`: pestañas interactivas en 1 clic (**Descripción** y **Prompt Base**) con indicador de cambios sin guardar, guardado independiente con feedback `"Guardado"`, editor `font-mono` oscuro con botón dedicado **"Copiar prompt"**, y botón **"Copiar para IA"** en la cabecera del modal usando el estado en vivo de ambos campos.
  - `src/App.tsx`: normalización, búsqueda, guardado (`handleSaveDescription`, `handleSaveNotes`) y persistencia en Supabase para `description` y `notes_prompt`.
- **Utilidades de Contexto IA y Exportación:**
  - `src/utils/buildAiContext.ts`: usa exclusivamente `project.description` (hasta 120 caracteres) como resumen corto del portafolio global.
  - `src/utils/buildProjectAiContext.ts`: separa claramente `## Descripción del Proyecto` y `## Prompt Base`.
  - `src/lib/exportUtils.ts`: exportación a Markdown incluye ambas secciones (`### Descripción del Proyecto` y `### Prompt Base`), además de exportarse ambos campos en JSON.

### Archivos Modificados
- `supabase/schema.sql`
- `src/types/database.ts`
- `src/components/ProjectCard.tsx`
- `src/components/ProjectFormModal.tsx`
- `src/components/ProjectDetailModal.tsx`
- `src/App.tsx`
- `src/utils/buildAiContext.ts`
- `src/utils/buildProjectAiContext.ts`
- `src/lib/exportUtils.ts`
- `AI_MEMORY.md`

---

## [2026-12-04] Fase 8 — Dashboard Interactivo (Drill-Down), Chips de Filtros e Historial del Navegador

### Acciones Completadas
- **Sincronización con Historial del Navegador (`src/utils/filterUrl.ts` y `src/App.tsx`):**
  - Creado estado unificado `FilterState` (`q`, `status`, `category`, `priority`, `stack`, `pending`) sincronizado con `window.history.pushState` / `replaceState` y restaurado automáticamente en el evento `popstate` (botones Atrás/Adelante del navegador sin recargar la página).
- **Tarjetas KPI Clicables (`src/components/StatsBar.tsx`):**
  - Convertidas las 4 tarjetas (`TOTAL PROYECTOS`, `EN DESARROLLO`, `DESPLEGADAS`, `SUBTAREAS`) en botones interactivos con estado activo resaltado, hover con ligera elevación, comportamiento toggle y scroll suave hacia el tablero (`boardRef`).
  - La tarjeta `SUBTAREAS` activa el filtro especial de proyectos con al menos una subtarea pendiente (`pendingSubtasksOnly`).
- **Etiquetas Clicables en Tarjetas (`src/components/ProjectCard.tsx`):**
  - Categoría y tags de Stack convertidos en botones con `e.stopPropagation()` (en Vista Tarjetas y Vista Lista) para filtrar en 1 clic con resaltado cuando están activos.
- **Chips de Filtros Activos y Selectores (`src/components/FilterBar.tsx`):**
  - Agregada barra de chips interactivos para quitar cada filtro activo en 1 clic (`Búsqueda`, `Estado`, `Categoría`, `Prioridad`, `Stack`, `Subtareas pendientes`) más botón discreto **"Limpiar filtros"**.
  - Ajustados los anchos mínimos y padding de los selectores (`Prioridad: Todas`, `Estado: Todos`, `Categoría: Todas`) para evitar recortes de texto en escritorio y móvil.

### Archivos Creados / Modificados
- Creado: `src/utils/filterUrl.ts`
- Modificados: `src/components/StatsBar.tsx`, `src/components/FilterBar.tsx`, `src/components/ProjectCard.tsx`, `src/App.tsx`, `AI_MEMORY.md`

---

## [2026-12-04] Fase 9 — Estandarización de Categorías y Uniformidad Visual de Tarjetas

### Acciones Completadas
- **Listado oficial de categorías (`src/constants/categories.ts`):**
  - Creada la constante `PROJECT_CATEGORIES` con las 9 categorías oficiales del ecosistema (`Utilidades y Redes`, `Ciberseguridad`, `Multimedia y Streaming`, `Productividad y Gestión`, `Juegos y Simuladores`, `Sistemas Empresariales / TI`, `Automatización y Scripts`, `IA y Agentes`, `Móvil y PWA`).
  - Eliminada la constante anterior `DEFAULT_CATEGORIES` en `src/types/database.ts`.
  - Actualizado `src/components/ProjectFormModal.tsx`: reemplazado el input libre por un `<select>` con las 9 categorías oficiales; si se edita un proyecto con categoría heredada, se conserva temporalmente como opción `(actual)` para facilitar su migración.
  - Actualizado `src/App.tsx`: el filtro de categorías combina `PROJECT_CATEGORIES` con cualquier categoría heredada aún presente en los proyectos cargados, sin duplicados.
- **Uniformidad visual y alineación de tarjetas (`src/components/ProjectCard.tsx`):**
  - Tarjetas del grid configuradas con `flex flex-col h-full` y bloque inferior (barra de subtareas + enlaces) fijado al fondo con `mt-auto`.
  - Categoría en una sola línea con `truncate` y `title` completo; título limitado a `line-clamp-2 min-h-[2.75rem]`; descripción con `line-clamp-2 min-h-[2.45rem]` consistente incluso cuando muestra *"Sin descripción"*.
  - Tags de stack en una sola fila compacta (`flex-nowrap overflow-hidden`, máximo 3 chips con `truncate max-w-[130px]` + indicador `+N`).

### Archivos Creados / Modificados
- Creado: `src/constants/categories.ts`
- Modificados: `src/types/database.ts`, `src/components/ProjectFormModal.tsx`, `src/components/ProjectCard.tsx`, `src/App.tsx`, `AI_MEMORY.md`
