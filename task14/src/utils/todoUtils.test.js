import { describe, it, expect } from 'vitest';
import { filterAndSortTodos, calculateStats } from './todoUtils.js';

const sampleTodos = [
  { id: '1', text: 'Бег', completed: false, createdAt: 100 },
  { id: '2', text: 'Алгебра', completed: true, createdAt: 300 },
  { id: '3', text: 'Веб-разработка', completed: false, createdAt: 200 },
];

describe('todoUtils', () => {
  it('фильтрует активные задачи и сортирует по алфавиту А -> Я', () => {
    const result = filterAndSortTodos(sampleTodos, 'active', 'alphaAsc');
    expect(result.map((t) => t.text)).toEqual(['Бег', 'Веб-разработка']);
  });

  it('сортирует задачи по дате добавления (сначала новые) без мутации исходного массива', () => {
    const copy = [...sampleTodos];
    const result = filterAndSortTodos(sampleTodos, 'all', 'newest');
    expect(result.map((t) => t.id)).toEqual(['2', '3', '1']);
    expect(sampleTodos).toEqual(copy);
  });

  it('возвращает пустой массив, если ни одна задача не подходит под фильтр', () => {
    const onlyActive = sampleTodos.filter((t) => !t.completed);
    const result = filterAndSortTodos(onlyActive, 'completed', 'newest');
    expect(result).toEqual([]);
  });

  it('корректно обрабатывает пустой список и некорректные аргументы', () => {
    expect(filterAndSortTodos([], 'all', 'newest')).toEqual([]);
    expect(filterAndSortTodos(null, 'unknown', 'unknown')).toEqual([]);
    expect(calculateStats(null)).toEqual({ total: 0, remaining: 0, completed: 0, percent: 0 });
  });

  it('правильно вычисляет статистику и процент выполнения', () => {
    expect(calculateStats(sampleTodos)).toEqual({
      total: 3,
      remaining: 2,
      completed: 1,
      percent: 33,
    });
  });

  it('вычисляет 100% при всех выполненных задачах', () => {
    const allDone = sampleTodos.map((t) => ({ ...t, completed: true }));
    expect(calculateStats(allDone).percent).toBe(100);
  });
});