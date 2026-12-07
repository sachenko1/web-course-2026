import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService, FilterType, Todo } from './todo.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  newTaskText = '';
  errorMessage = '';
  currentFilter: FilterType = 'all';

  readonly filters: { id: FilterType; label: string }[] = [
    { id: 'all', label: 'Все' },
    { id: 'active', label: 'Активные' },
    { id: 'completed', label: 'Завершённые' },
  ];

  constructor(private todoService: TodoService) {}

  get visibleTodos(): Todo[] {
    return this.todoService.getFiltered(this.currentFilter);
  }

  get stats() {
    return this.todoService.getStats();
  }

  addTask(): void {
    const error = this.todoService.add(this.newTaskText);
    if (error) {
      this.errorMessage = error;
      return;
    }
    this.newTaskText = '';
    this.errorMessage = '';
  }

  clearError(): void {
    if (this.errorMessage) this.errorMessage = '';
  }

  toggleTask(id: number): void {
    this.todoService.toggle(id);
  }

  deleteTask(id: number): void {
    this.todoService.remove(id);
  }

  setFilter(filter: FilterType): void {
    this.currentFilter = filter;
  }

  @HostListener('document:contextmenu', ['$event'])
  onContextMenu(e: MouseEvent): void {
    if (!(e.target instanceof HTMLInputElement)) e.preventDefault();
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(e: KeyboardEvent): void {
    const blocked = ['c', 'a', 'x', 'u', 's'].includes(e.key.toLowerCase());
    if ((e.ctrlKey || e.metaKey) && blocked && !(document.activeElement instanceof HTMLInputElement)) {
      e.preventDefault();
    }
  }
}