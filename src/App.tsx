import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { EmptyProjectsState } from './components/EmptyProjectsState';
import { FilterBar, type ViewMode } from './components/FilterBar';
import { Header } from './components/Header';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectFormModal } from './components/ProjectFormModal';
import { StatsBar } from './components/StatsBar';
import { PROJECT_CATEGORIES } from './constants/categories';
import { exportProjectsToJson, exportProjectsToMarkdown } from './lib/exportUtils';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { buildAiContext, copyTextToClipboard } from './utils/buildAiContext';
import {
  DEFAULT_FILTERS,
  hasAnyActiveFilter,
  readFiltersFromUrl,
  syncFiltersToUrl,
  type FilterState,
} from './utils/filterUrl';
import {
  PRIORITY_META,
  getNextPriority,
  getNextStatus,
  type Project,
  type ProjectFormValues,
  type ProjectPriority,
  type ProjectStatus,
  type Subtask,
} from './types/database';

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === 'object' && err !== null && 'message' in err) {
    const e = err as { message?: string; details?: string; hint?: string; code?: string };
    const parts = [e.message, e.details, e.hint].filter(Boolean);
    if (parts.length > 0) {
      return e.code ? `[${e.code}] ${parts.join(' — ')}` : parts.join(' — ');
    }
  }
  return fallback;
}

function normalizeProject(raw: Project): Project {
  const subtasks = Array.isArray(raw.subtasks)
    ? [...raw.subtasks].sort(
        (a, b) => a.position - b.position || a.created_at.localeCompare(b.created_at),
      )
    : [];
  return {
    ...raw,
    stack: Array.isArray(raw.stack) ? raw.stack : [],
    description: raw.description ?? '',
    notes_prompt: raw.notes_prompt ?? '',
    subtasks,
  };
}

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [projects, setProjects] = useState<Project[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Filters (URL-synced) & view state
  const [filters, setFilters] = useState<FilterState>(() => readFiltersFromUrl());
  const boardRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const saved = localStorage.getItem('bd_view_mode');
    return saved === 'list' ? 'list' : 'grid';
  });

  // Modals
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    localStorage.setItem('bd_view_mode', viewMode);
  }, [viewMode]);

  // Restore filters on browser Back / Forward
  useEffect(() => {
    function handlePopState() {
      setFilters(readFiltersFromUrl());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const updateFilters = useCallback(
    (updater: (prev: FilterState) => FilterState, mode: 'push' | 'replace' = 'push') => {
      setFilters((prev) => {
        const next = updater(prev);
        syncFiltersToUrl(next, mode);
        return next;
      });
    },
    [],
  );

  const scrollToBoard = useCallback(() => {
    requestAnimationFrame(() => {
      boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  // Auth listener
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session ?? null);
        setAuthLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession ?? null);
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchProjects = useCallback(async (showSpinner = false) => {
    if (!session?.user) return;
    if (showSpinner) setDataLoading(true);
    setErrorBanner(null);

    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*, subtasks(*)')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      const normalized = ((data ?? []) as Project[]).map(normalizeProject);
      setProjects(normalized);
    } catch (err) {
      setErrorBanner(getErrorMessage(err, 'Error al cargar proyectos.'));
    } finally {
      if (showSpinner) setDataLoading(false);
    }
  }, [session?.user]);

  // Fetch initial data & subscribe to Supabase Realtime
  useEffect(() => {
    if (!session?.user) {
      setProjects([]);
      setSelectedProjectId(null);
      return;
    }

    fetchProjects(true);

    const userId = session.user.id;
    const channel = supabase
      .channel(`bd-hub-sync-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects', filter: `user_id=eq.${userId}` },
        () => {
          fetchProjects(false);
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'subtasks', filter: `user_id=eq.${userId}` },
        () => {
          fetchProjects(false);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session?.user, fetchProjects]);

  const categories = useMemo(() => {
    const set = new Set<string>(PROJECT_CATEGORIES);
    projects.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const stackQuery = filters.stack.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (filters.status !== 'all' && p.status !== filters.status) return false;
        if (filters.category !== 'all' && p.category !== filters.category) return false;
        if (filters.priority !== 'all' && p.priority !== filters.priority) return false;
        if (
          stackQuery &&
          !p.stack.some((tech) => tech.toLowerCase() === stackQuery)
        ) {
          return false;
        }
        if (
          filters.pendingSubtasksOnly &&
          !p.subtasks.some((s) => !s.is_completed)
        ) {
          return false;
        }
        if (q) {
          const haystack = [
            p.name,
            p.category,
            p.description,
            p.notes_prompt,
            ...p.stack,
            ...p.subtasks.map((s) => s.title),
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const prioDiff = PRIORITY_META[a.priority].order - PRIORITY_META[b.priority].order;
        if (prioDiff !== 0) return prioDiff;
        return b.updated_at.localeCompare(a.updated_at);
      });
  }, [projects, filters]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) ?? null,
    [projects, selectedProjectId],
  );

  const hasActiveFilters = hasAnyActiveFilter(filters);

  function clearFilters() {
    updateFilters(() => DEFAULT_FILTERS, 'push');
  }

  function handleKpiToggleStatus(target: 'in_progress' | 'deployed') {
    updateFilters(
      (prev) =>
        prev.status === target && !prev.pendingSubtasksOnly
          ? { ...prev, status: 'all' }
          : { ...DEFAULT_FILTERS, status: target },
      'push',
    );
    scrollToBoard();
  }

  function handleKpiTogglePendingSubtasks() {
    updateFilters(
      (prev) =>
        prev.pendingSubtasksOnly
          ? { ...prev, pendingSubtasksOnly: false }
          : { ...DEFAULT_FILTERS, pendingSubtasksOnly: true },
      'push',
    );
    scrollToBoard();
  }

  function handleSelectCategory(category: string) {
    updateFilters(
      (prev) => ({
        ...prev,
        category: prev.category === category ? 'all' : category,
      }),
      'push',
    );
  }

  function handleSelectStack(tech: string) {
    updateFilters(
      (prev) => ({
        ...prev,
        stack: prev.stack.toLowerCase() === tech.toLowerCase() ? '' : tech,
      }),
      'push',
    );
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  async function handleSaveProject(values: ProjectFormValues) {
    if (!session?.user) return;
    setErrorBanner(null);

    const payload = {
      name: values.name,
      category: values.category,
      status: values.status,
      priority: values.priority,
      stack: values.stack,
      github_url: values.github_url || null,
      live_url: values.live_url || null,
      gemini_chat_url: values.gemini_chat_url || null,
      description: values.description,
      notes_prompt: values.notes_prompt,
    };

    if (editingProject) {
      const { error } = await supabase
        .from('projects')
        .update(payload)
        .eq('id', editingProject.id);
      if (error) throw error;
    } else {
      const { error } = await supabase.from('projects').insert({
        ...payload,
        user_id: session.user.id,
      });
      if (error) throw error;
    }

    await fetchProjects(false);
  }

  async function handleDeleteProject(project: Project) {
    const confirmed = window.confirm(
      `¿Eliminar "${project.name}" y todas sus subtareas? Esta acción no se puede deshacer.`,
    );
    if (!confirmed) return;

    setErrorBanner(null);
    const { error } = await supabase.from('projects').delete().eq('id', project.id);
    if (error) {
      setErrorBanner(error.message);
      return;
    }
    if (selectedProjectId === project.id) {
      setSelectedProjectId(null);
    }
    setProjects((prev) => prev.filter((p) => p.id !== project.id));
  }

  async function handleStatusChange(projectId: string, status: ProjectStatus) {
    const previous = projects.find((p) => p.id === projectId)?.status;
    if (!previous || previous === status) return;

    setErrorBanner(null);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, status } : p)));

    const { error } = await supabase.from('projects').update({ status }).eq('id', projectId);
    if (error) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, status: previous } : p)),
      );
      setErrorBanner(getErrorMessage(error, 'No se pudo actualizar el estado.'));
    }
  }

  async function handlePriorityChange(projectId: string, priority: ProjectPriority) {
    const previous = projects.find((p) => p.id === projectId)?.priority;
    if (!previous || previous === priority) return;

    setErrorBanner(null);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, priority } : p)));

    const { error } = await supabase.from('projects').update({ priority }).eq('id', projectId);
    if (error) {
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, priority: previous } : p)),
      );
      setErrorBanner(getErrorMessage(error, 'No se pudo actualizar la prioridad.'));
    }
  }

  function handleCycleStatus(project: Project) {
    void handleStatusChange(project.id, getNextStatus(project.status));
  }

  function handleCyclePriority(project: Project) {
    void handlePriorityChange(project.id, getNextPriority(project.priority));
  }

  async function handleSaveDescription(projectId: string, description: string) {
    const { error } = await supabase
      .from('projects')
      .update({ description })
      .eq('id', projectId);
    if (error) {
      setErrorBanner(getErrorMessage(error, 'No se pudo guardar la descripción.'));
      return;
    }
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, description } : p)));
  }

  async function handleSaveNotes(projectId: string, notes_prompt: string) {
    const { error } = await supabase
      .from('projects')
      .update({ notes_prompt })
      .eq('id', projectId);
    if (error) {
      setErrorBanner(getErrorMessage(error, 'No se pudo guardar el prompt base.'));
      return;
    }
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, notes_prompt } : p)));
  }

  async function handleAddSubtask(projectId: string, title: string) {
    if (!session?.user) return;
    const target = projects.find((p) => p.id === projectId);
    const nextPosition = target ? target.subtasks.length : 0;

    const { data, error } = await supabase
      .from('subtasks')
      .insert({
        project_id: projectId,
        user_id: session.user.id,
        title,
        is_completed: false,
        position: nextPosition,
      })
      .select()
      .single();

    if (error) {
      setErrorBanner(error.message);
      return;
    }

    if (data) {
      const created = data as Subtask;
      setProjects((prev) =>
        prev.map((p) =>
          p.id === projectId ? { ...p, subtasks: [...p.subtasks, created] } : p,
        ),
      );
    }
  }

  async function handleToggleSubtask(subtask: Subtask) {
    const nextCompleted = !subtask.is_completed;
    setProjects((prev) =>
      prev.map((p) =>
        p.id === subtask.project_id
          ? {
              ...p,
              subtasks: p.subtasks.map((s) =>
                s.id === subtask.id ? { ...s, is_completed: nextCompleted } : s,
              ),
            }
          : p,
      ),
    );

    const { error } = await supabase
      .from('subtasks')
      .update({ is_completed: nextCompleted })
      .eq('id', subtask.id);

    if (error) {
      setErrorBanner(error.message);
      fetchProjects(false);
    }
  }

  async function handleDeleteSubtask(subtask: Subtask) {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === subtask.project_id
          ? { ...p, subtasks: p.subtasks.filter((s) => s.id !== subtask.id) }
          : p,
      ),
    );

    const { error } = await supabase.from('subtasks').delete().eq('id', subtask.id);
    if (error) {
      setErrorBanner(error.message);
      fetchProjects(false);
    }
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <div className="flex items-center gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
          <span>Conectando con Black Dragon Hub...</span>
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured || !session) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-[#09090b] bd-surface text-zinc-100 flex flex-col">
      <Header
        userEmail={session.user.email ?? 'Usuario'}
        projectCount={projects.length}
        onNewProject={() => {
          setEditingProject(null);
          setFormModalOpen(true);
        }}
        onCopyAiContext={async () => {
          const contextText = buildAiContext(projects);
          return copyTextToClipboard(contextText);
        }}
        onExportJson={() => exportProjectsToJson(projects)}
        onExportMarkdown={() => exportProjectsToMarkdown(projects)}
        onSignOut={handleSignOut}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5">
        {errorBanner && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 flex items-center justify-between gap-3 text-xs sm:text-sm text-rose-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="break-words">{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => fetchProjects(true)}
              className="bd-btn-secondary px-2.5 py-1 text-xs shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reintentar
            </button>
          </div>
        )}

        <StatsBar
          projects={projects}
          activeStatus={filters.status}
          pendingSubtasksOnly={filters.pendingSubtasksOnly}
          hasActiveFilters={hasActiveFilters}
          onShowAll={clearFilters}
          onToggleInProgress={() => handleKpiToggleStatus('in_progress')}
          onToggleDeployed={() => handleKpiToggleStatus('deployed')}
          onTogglePendingSubtasks={handleKpiTogglePendingSubtasks}
        />

        {dataLoading ? (
          <div className="py-16 flex items-center justify-center gap-3 text-zinc-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-violet-500" />
            <span>Sincronizando proyectos...</span>
          </div>
        ) : projects.length === 0 ? (
          <EmptyProjectsState
            onCreateProject={() => {
              setEditingProject(null);
              setFormModalOpen(true);
            }}
          />
        ) : (
          <div ref={boardRef} className="space-y-5 scroll-mt-20">
            <FilterBar
              search={filters.search}
              onSearchChange={(val) =>
                updateFilters((prev) => ({ ...prev, search: val }), 'replace')
              }
              statusFilter={filters.status}
              onStatusChange={(val) =>
                updateFilters((prev) => ({ ...prev, status: val }), 'push')
              }
              categoryFilter={filters.category}
              onCategoryChange={(val) =>
                updateFilters((prev) => ({ ...prev, category: val }), 'push')
              }
              priorityFilter={filters.priority}
              onPriorityChange={(val) =>
                updateFilters((prev) => ({ ...prev, priority: val }), 'push')
              }
              stackFilter={filters.stack}
              onClearStack={() =>
                updateFilters((prev) => ({ ...prev, stack: '' }), 'push')
              }
              pendingSubtasksOnly={filters.pendingSubtasksOnly}
              onClearPendingSubtasks={() =>
                updateFilters((prev) => ({ ...prev, pendingSubtasksOnly: false }), 'push')
              }
              categories={categories}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
              filteredCount={filteredProjects.length}
              totalCount={projects.length}
            />

            {filteredProjects.length === 0 ? (
              <div className="bd-card p-8 text-center space-y-3">
                <p className="text-sm text-zinc-300">
                  Ningún proyecto coincide con los filtros actuales.
                </p>
                <button type="button" onClick={clearFilters} className="bd-btn-secondary text-xs">
                  Limpiar filtros
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    viewMode="grid"
                    activeCategory={filters.category}
                    activeStack={filters.stack}
                    onOpenDetail={(p) => setSelectedProjectId(p.id)}
                    onEdit={(p) => {
                      setEditingProject(p);
                      setFormModalOpen(true);
                    }}
                    onDelete={handleDeleteProject}
                    onCycleStatus={handleCycleStatus}
                    onCyclePriority={handleCyclePriority}
                    onSelectCategory={handleSelectCategory}
                    onSelectStack={handleSelectStack}
                  />
                ))}
              </section>
            ) : (
              <section className="space-y-2.5">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    viewMode="list"
                    activeCategory={filters.category}
                    activeStack={filters.stack}
                    onOpenDetail={(p) => setSelectedProjectId(p.id)}
                    onEdit={(p) => {
                      setEditingProject(p);
                      setFormModalOpen(true);
                    }}
                    onDelete={handleDeleteProject}
                    onCycleStatus={handleCycleStatus}
                    onCyclePriority={handleCyclePriority}
                    onSelectCategory={handleSelectCategory}
                    onSelectStack={handleSelectStack}
                  />
                ))}
              </section>
            )}
          </div>
        )}
      </main>

      {/* Detail Modal (Subtasks + Prompt Base) */}
      {selectedProject && (
        <ProjectDetailModal
          project={selectedProject}
          onClose={() => setSelectedProjectId(null)}
          onEditProject={(p) => {
            setEditingProject(p);
            setFormModalOpen(true);
          }}
          onDeleteProject={handleDeleteProject}
          onStatusChange={handleStatusChange}
          onPriorityChange={handlePriorityChange}
          onSaveDescription={handleSaveDescription}
          onSaveNotes={handleSaveNotes}
          onAddSubtask={handleAddSubtask}
          onToggleSubtask={handleToggleSubtask}
          onDeleteSubtask={handleDeleteSubtask}
        />
      )}

      {/* Create / Edit Modal */}
      {formModalOpen && (
        <ProjectFormModal
          initialProject={editingProject}
          onClose={() => {
            setFormModalOpen(false);
            setEditingProject(null);
          }}
          onSubmit={handleSaveProject}
        />
      )}
    </div>
  );
}

export default App;
