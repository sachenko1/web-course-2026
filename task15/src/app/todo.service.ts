import { Injectable } from '@angular/core';

export interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export type FilterType = 'all' | 'active' | 'completed';

@Injectable({
  providedIn: 'root',
})
export class TodoService {
  private readonly storageKey = 'angular_todos_v1';
  private todos: Todo[] = this.load();

  private load(): Todo[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private save(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.todos));
  }

  getFiltered(filter: FilterType): Todo[] {
    if (filter === 'active') return this.todos.filter((t) => !t.completed);
    if (filter === 'completed') return this.todos.filter((t) => t.completed);
    return [...this.todos];
  }

  getStats() {
    const total = this.todos.length;
    const completed = this.todos.filter((t) => t.completed).length;
    const remaining = total - completed;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    return { total, remaining, completed, percent };
  }

  add(rawText: string): string {
    const text = rawText.trim();
    if (!text) return 'Пожалуйста, введите текст задачи';
    const exists = this.todos.some((t) => t.text.toLowerCase() === text.toLowerCase());
    if (exists) return 'Такая задача уже есть в списке';
    this.todos.unshift({ id: Date.now(), text, completed: false });
    this.save();
    return '';
  }

  toggle(id: number): void {
    this.todos = this.todos.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    this.save();
  }

  remove(id: number): void {
    this.todos = this.todos.filter((t) => t.id !== id);
    this.save();
  }
}