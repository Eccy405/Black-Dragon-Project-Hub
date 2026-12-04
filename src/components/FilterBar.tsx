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
      <div className="flex flex-col lg:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar por nombre, stack, categoría o prompt..."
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
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex items-center gap-2">
          <select
            aria-label="Filtrar por estado"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as ProjectStatus | 'all')}
            className="bd-input py-2 text-xs sm:text-sm lg:w-40"
          >
            <option value="all">Estado: Todos</option>
            {(Object.keys(STATUS_META) as ProjectStatus[]).map((key) => (
              <option key={key} value={key}>
                {STATUS_META[key].label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrar por categoría"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="bd-input py-2 text-xs sm:text-sm lg:w-44"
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
            className="bd-input py-2 text-xs sm:text-sm col-span-2 sm:col-span-1 lg:w-36"
          >
            <option value="all">Prioridad: Todas</option>
            {(Object.keys(PRIORITY_META) as ProjectPriority[]).map((key) => (
              <option key={key} value={key}>
                Prioridad {PRIORITY_META[key].label}
              </option>
            ))}
          </select>

          {/* View Mode Toggle */}
          <div className="hidden lg:flex items-center bg-[#09090b] border border-[#272734] rounded-lg p-1 shrink-0">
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

      {/* Bottom meta row */}
      <div className="flex items-center justify-between gap-2 pt-1 text-xs text-zinc-400">
        <div className="flex items-center gap-2 flex-wrap">
          <span>
            Mostrando <strong className="text-zinc-200">{filteredCount}</strong> de{' '}
            <strong className="text-zinc-200">{totalCount}</strong>
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-violet-400 hover:text-violet-300 underline underline-offset-2"
            >
              Limpiar filtros
            </button>
          )}
        </div>

        {/* Mobile/Tablet View Mode Toggle */}
        <div className="flex lg:hidden items-center bg-[#09090b] border border-[#272734] rounded-lg p-0.5">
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
