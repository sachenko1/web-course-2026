import { useState, useEffect, useMemo, useCallback } from 'react';
import TodoForm from './components/TodoForm.jsx';
import Filters from './components/Filters.jsx';
import Stats from './components/Stats.jsx';
import TodoList from './components/TodoList.jsx';

const STORAGE_KEY = 'react_todos_v1';

const FILTER_MAP = {
  all: () => true,
  active: (t) => !t.completed,
  completed: (t) => t.completed,
};

const SORT_MAP = {
  newest: (a, b) => b.createdAt - a.createdAt,
  oldest: (a, b) => a.createdAt - b.createdAt,
  alphaAsc: (a, b) => a.text.localeCompare(b.text, 'ru'),
  alphaDesc: (a, b) => b.text.localeCompare(a.text, 'ru'),
};

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const handleAdd = useCallback((text, completed) => {
    const exists = todos.some((t) => t.text.toLowerCase() === text.toLowerCase());
    if (exists) return 'Такая задача уже есть в списке';
    setTodos((prev) => [
      ...prev,
      { id: crypto.randomUUID(), text, completed, createdAt: Date.now() },
    ]);
    return '';
  }, [todos]);

  const handleToggle = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }, []);

  const handleDelete = useCallback((id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const visibleTodos = useMemo(() => {
    const predicate = FILTER_MAP[filter] || FILTER_MAP.all;
    const comparator = SORT_MAP[sort] || SORT_MAP.newest;
    return [...todos.filter(predicate)].sort(comparator);
  }, [todos, filter, sort]);

  const stats = useMemo(() => {
    const completed = todos.filter((t) => t.completed).length;
    const total = todos.length;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    return { total, remaining: total - completed, completed, percent };
  }, [todos]);

  return (
    <>
      <div className="ambient-glow glow-1"></div>
      <div className="ambient-glow glow-2"></div>

      <main className="todo-app">
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${stats.percent}%` }}></div>
        </div>

        <header className="app-header">
          <h1 className="app-title">Мои задачи</h1>
          <p className="app-subtitle">Организуйте рабочий процесс эффективно и без суеты</p>
        </header>

        <section className="todo-input-section">
          <TodoForm onAdd={handleAdd} />
        </section>

        <section className="todo-controls">
          <Filters
            filter={filter}
            onFilterChange={setFilter}
            sort={sort}
            onSortChange={setSort}
          />
          <Stats total={stats.total} remaining={stats.remaining} completed={stats.completed} />
        </section>

        <section className="todo-list-container">
          <TodoList
            items={visibleTodos}
            hasAnyTodos={todos.length > 0}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        </section>
      </main>
    </>
  );
}