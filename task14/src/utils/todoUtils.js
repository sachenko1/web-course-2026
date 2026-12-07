export const FILTER_MAP = {
  all: () => true,
  active: (t) => !t.completed,
  completed: (t) => t.completed,
};

export const SORT_MAP = {
  newest: (a, b) => b.createdAt - a.createdAt,
  oldest: (a, b) => a.createdAt - b.createdAt,
  alphaAsc: (a, b) => a.text.localeCompare(b.text, 'ru'),
  alphaDesc: (a, b) => b.text.localeCompare(a.text, 'ru'),
};

export function filterAndSortTodos(todos, filter = 'all', sort = 'newest') {
  if (!Array.isArray(todos)) return [];
  const predicate = FILTER_MAP[filter] || FILTER_MAP.all;
  const comparator = SORT_MAP[sort] || SORT_MAP.newest;
  return [...todos.filter(predicate)].sort(comparator);
}

export function calculateStats(todos) {
  if (!Array.isArray(todos)) return { total: 0, remaining: 0, completed: 0, percent: 0 };
  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const remaining = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  return { total, remaining, completed, percent };
}