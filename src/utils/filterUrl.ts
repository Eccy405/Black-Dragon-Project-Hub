import {
  PRIORITY_ORDER,
  STATUS_ORDER,
  type ProjectPriority,
  type ProjectStatus,
} from '../types/database';

export interface FilterState {
  search: string;
  status: ProjectStatus | 'all';
  category: string;
  priority: ProjectPriority | 'all';
  stack: string;
  pendingSubtasksOnly: boolean;
}

export const DEFAULT_FILTERS: FilterState = {
  search: '',
  status: 'all',
  category: 'all',
  priority: 'all',
  stack: '',
  pendingSubtasksOnly: false,
};

export function hasAnyActiveFilter(f: FilterState): boolean {
  return Boolean(
    f.search.trim() ||
      f.status !== 'all' ||
      f.category !== 'all' ||
      f.priority !== 'all' ||
      f.stack.trim() ||
      f.pendingSubtasksOnly,
  );
}

export function readFiltersFromUrl(searchString: string = window.location.search): FilterState {
  const params = new URLSearchParams(searchString);

  const rawStatus = params.get('status');
  const status: ProjectStatus | 'all' =
    rawStatus && (STATUS_ORDER as string[]).includes(rawStatus)
      ? (rawStatus as ProjectStatus)
      : 'all';

  const rawPriority = params.get('priority');
  const priority: ProjectPriority | 'all' =
    rawPriority && (PRIORITY_ORDER as string[]).includes(rawPriority)
      ? (rawPriority as ProjectPriority)
      : 'all';

  const category = params.get('category')?.trim() || 'all';
  const stack = params.get('stack')?.trim() || '';
  const search = params.get('q') ?? '';
  const pendingParam = params.get('pending');
  const pendingSubtasksOnly = pendingParam === '1' || pendingParam === 'true';

  return {
    search,
    status,
    category,
    priority,
    stack,
    pendingSubtasksOnly,
  };
}

export function buildFilterQueryString(filters: FilterState): string {
  const params = new URLSearchParams();

  if (filters.search.trim()) params.set('q', filters.search.trim());
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.category !== 'all') params.set('category', filters.category);
  if (filters.priority !== 'all') params.set('priority', filters.priority);
  if (filters.stack.trim()) params.set('stack', filters.stack.trim());
  if (filters.pendingSubtasksOnly) params.set('pending', '1');

  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function syncFiltersToUrl(filters: FilterState, mode: 'push' | 'replace' = 'push') {
  const nextSearch = buildFilterQueryString(filters);
  if (window.location.search === nextSearch) return;

  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
  if (mode === 'replace') {
    window.history.replaceState(null, '', nextUrl);
  } else {
    window.history.pushState(null, '', nextUrl);
  }
}
