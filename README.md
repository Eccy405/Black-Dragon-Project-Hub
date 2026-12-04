# Black Dragon Project Hub

Aplicación web personal de gestión de proyectos, ideas de apps y tareas de desarrollo con sincronización en la nube mediante **Supabase**, diseñada bajo la estética **Black Dragon** (modo oscuro profundo con acentos púrpura/violeta) y enfoque *Mobile-First* para operar cómodamente desde PC, monitores/TV 4K y celular.

## Características Principales

- **Autenticación segura con Supabase Auth:** Inicio de sesión por correo/contraseña y cierre de sesión instantáneo.
- **Privacidad con Row Level Security (RLS):** Cada usuario solo puede leer, crear, editar y eliminar sus propios proyectos y subtareas (`auth.uid() = user_id`).
- **Tablero Dual (Tarjetas y Lista):** CRUD completo con sincronización en tiempo real entre dispositivos.
- **Accesos Directos por Proyecto:** Botones rápidos hacia el repositorio de **GitHub**, **App Desplegada** y **Chat de Gemini**.
- **Subtareas y Prompt Base:** Checklist interactivo con barra de progreso automática (`% completado`) y editor de Notas / Prompt Base con botón de copiado rápido.
- **Backlog Inicial Automático:** Botón opcional para poblar ideas iniciales cuando la cuenta está vacía.
- **Filtros, Búsqueda y Contadores:** Resumen superior (Total, En desarrollo, Desplegadas) y filtros combinables por estado, categoría, prioridad y texto.
- **Respaldo Local Bajo Demanda:** Exportación en un clic a **JSON** y **Markdown (`.md`)**.

## Arquitectura y Stack Tecnológico

| Capa | Tecnología |
| --- | --- |
| Frontend | React 18, TypeScript, Vite |
| Estilos | Tailwind CSS (ligero, sin librerías pesadas) + Lucide Icons |
| Backend / DB | Supabase (PostgreSQL + Realtime + Auth + RLS) |
| Hosting | Vercel / Cloudflare Pages (SPA estática) |

```text
src/
├── components/
│   ├── AuthScreen.tsx        # Login / Registro estética Black Dragon
│   ├── Header.tsx            # Barra superior, exportación y sesión
│   ├── StatsBar.tsx          # Resumen de métricas
│   ├── FilterBar.tsx         # Búsqueda, filtros y cambio de vista
│   ├── ProjectCard.tsx       # Tarjeta y fila de lista con accesos directos
│   ├── ProjectDetailModal.tsx# Checklist de subtareas + editor de Prompt Base
│   ├── ProjectFormModal.tsx  # Crear / editar proyecto
│   └── EmptyBacklogState.tsx # Carga rápida del Backlog Inicial
├── data/
│   └── initialBacklog.ts     # Ideas iniciales precargables
├── lib/
│   ├── supabase.ts           # Cliente Supabase y validación de entorno
│   └── exportUtils.ts        # Exportación a JSON y Markdown
├── types/
│   └── database.ts           # Tipos TypeScript para proyectos y subtareas
├── App.tsx
└── main.tsx
```

## Configuración de Supabase

1. Crea un nuevo proyecto en [Supabase](https://supabase.com/).
2. Dirígete a **SQL Editor**, abre el archivo [`supabase/schema.sql`](supabase/schema.sql), copia su contenido y ejecútalo.
   - Esto creará las tablas `projects` y `subtasks`, índices, triggers de `updated_at`, políticas RLS estrictas y publicación de Realtime.
3. En **Authentication → Providers**, verifica que **Email** esté habilitado.
   - *(Opcional)* Si es para uso personal inmediato, puedes desactivar *Confirm email* en **Authentication → Providers → Email** para iniciar sesión sin verificación previa por correo.
4. En **Project Settings → API**, copia:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)

## Desarrollo Local

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local
# Edita .env.local y coloca tus credenciales de Supabase

# 3. Iniciar servidor de desarrollo
npm run dev

# 4. Compilar para producción
npm run build
```

## Despliegue en Vercel / Cloudflare Pages

1. Conecta este repositorio en **Vercel** o **Cloudflare Pages**.
2. Configura el comando de compilación:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Agrega las variables de entorno en el panel del proveedor:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Despliega. Nunca subas archivos `.env` ni llaves reales al repositorio.
