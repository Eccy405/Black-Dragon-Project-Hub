import { LayoutGrid, List, Search, X } from 'lucide-react';
import {
  PRIORITY_META,
  STATUS_META,
  type ProjectPriority,
  type ProjectStatus,
} from '../types/database';

export type ViewMode = 'grid' | 'list';

interface FilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  statusFilter: ProjectStatus | 'all';
  onStatusChange: (val: ProjectStatus | 'all') => void;
  categoryFilter: string;
  onCategoryChange: (val: string) => void;
  priorityFilter: ProjectPriority | 'all';
  onPriorityChange: (val: ProjectPriority | 'all') => void;
  stackFilter: string;
  onClearStack: () => void;
  pendingSubtasksOnly: boolean;
  onClearPendingSubtasks: () => void;
  categories: string[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  filteredCount: number;
  totalCount: number;
}

export function FilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  priorityFilter,
  onPriorityChange,
  stackFilter,
  onClearStack,
  pendingSubtasksOnly,
  onClearPendingSubtasks,
  categories,
  viewMode,
  onViewModeChange,
  hasActiveFilters,
  onClearFilters,
  filteredCount,
  totalCount,
}: FilterBarProps) {
  return (
    <section className="bd-card p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-col xl:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nombre, stack, categoría, descripción o prompt..."
            className="bd-input pl-10 pr-9 py-2"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Select Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 xl:flex items-center gap-2 shrink-0">
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as ProjectStatus | 'all')}
            className="bd-input py-2 pl-3 pr-7 text-xs sm:text-sm xl:w-auto xl:min-w-[164px]"
          >
            <option value="all">Estado: Todos</option>
            {(Object.keys(STATUS_META) as ProjectStatus[]).map((key) => (
              <option key={key} value={key}>
                Estado: {STATUS_META[key].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="bd-input py-2 pl-3 pr-7 text-xs sm:text-sm xl:w-auto xl:min-w-[180px]"
          >
            <option value="all">Categoría: Todas</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por prioridad"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value as ProjectPriority | 'all')}
            className="bd-input py-2 pl-3 pr-7 text-xs sm:text-sm xl:w-auto xl:min-w-[164px]"
          >
            <option value="all">Prioridad: Todas</option>
            {(Object.keys(PRIORITY_META) as ProjectPriority[]).map((key) => (
              <option key={key} value={key}>
                Prioridad: {PRIORITY_META[key].label}
              </option>
            ))}
          </select>

          {/* Desktop View Mode Toggle */}
          <div className="hidden xl:flex items-center bg-[#09090b] border border-white/10 rounded-lg p-1 shrink-0">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              title="Vista Tarjetas"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'grid'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('list')}
              title="Vista Lista"
              className={`p-1.5 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-violet-600 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active Filter Chips Row */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-white/[0.07]">
          {search.trim() && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/[0.06] border border-white/15 hover:border-white/30 text-zinc-200 transition-colors cursor-pointer"
            >
              <span>Búsqueda: &ldquo;{search.trim()}&rdquo;</span>
              <X className="w-3 h-3 text-zinc-400" />
            </button>
          )}

          {statusFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onStatusChange('all')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${STATUS_META[statusFilter].activePillClass}`}
            >
              <span>Estado: {STATUS_META[statusFilter].label}</span>
              <X className="w-3 h-3 opacity-80" />
            </button>
          )}

          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onCategoryChange('all')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-violet-500/15 border border-violet-400/50 hover:border-violet-300 text-violet-200 transition-colors cursor-pointer"
            >
              <span>Categoría: {categoryFilter}</span>
              <X className="w-3 h-3 text-violet-300" />
            </button>
          )}

          {priorityFilter !== 'all' && (
            <button
              type="button"
              onClick={() => onPriorityChange('all')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${PRIORITY_META[priorityFilter].activePillClass}`}
            >
              <span>Prioridad: {PRIORITY_META[priorityFilter].label}</span>
              <X className="w-3 h-3 opacity-80" />
            </button>
          )}

          {stackFilter.trim() && (
            <button
              type="button"
              onClick={onClearStack}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium font-mono bg-sky-500/15 border border-sky-400/50 hover:border-sky-300 text-sky-200 transition-colors cursor-pointer"
            >
              <span>Stack: {stackFilter}</span>
              <X className="w-3 h-3 text-sky-300" />
            </button>
          )}

          {pendingSubtasksOnly && (
            <button
              type="button"
              onClick={onClearPendingSubtasks}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-fuchsia-500/15 border border-fuchsia-400/50 hover:border-fuchsia-300 text-fuchsia-200 transition-colors cursor-pointer"
            >
              <span>Subtareas pendientes</span>
              <X className="w-3 h-3 text-fuchsia-300" />
            </button>
          )}

          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs text-zinc-400 hover:text-violet-300 underline underline-offset-2 ml-1 transition-colors cursor-pointer"
          >
            Limpiar filtros
          </button>
        </div>
      )}

      {/* Bottom meta row */}
      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs text-zinc-400">
        <span>
          Mostrando <strong className="text-zinc-200">{filteredCount}</strong> de{' '}
          <strong className="text-zinc-200">{totalCount}</strong>
        </span>

        {/* Mobile/Tablet View Mode Toggle */}
        <div className="flex xl:hidden items-center bg-[#09090b] border border-white/10 rounded-lg p-0.5">
          <button
            type="button"
            onClick={() => onViewModeChange('grid')}
            aria-label="Vista Tarjetas"
            className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${
              viewMode === 'grid' ? 'bg-violet-600 text-white' : 'text-zinc-400'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Tarjetas</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-label="Vista Lista"
            className={`px-2 py-1 rounded text-xs flex items-center gap-1 ${
              viewMode === 'list' ? 'bg-violet-600 text-white' : 'text-zinc-400'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Lista</span>
          </button>
        </div>
      </div>
    </section>
  );
}
