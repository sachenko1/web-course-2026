import { memo } from 'react';
import TodoItem from './TodoItem.jsx';

function TodoList({ items, hasAnyTodos, onToggle, onDelete }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <div className="empty-graphic-wrapper">
          <svg className="empty-vector" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="12" y="10" width="40" height="46" rx="4" strokeOpacity="0.85" />
            <line x1="20" y1="22" x2="44" y2="22" strokeOpacity="0.5" />
            <line x1="20" y1="30" x2="36" y2="30" strokeOpacity="0.5" />
            <circle cx="22" cy="40" r="2.5" fill="currentColor" fillOpacity="0.4" />
            <line x1="28" y1="40" x2="42" y2="40" strokeOpacity="0.5" />
          </svg>
        </div>
        <p className="empty-text">
          {hasAnyTodos ? 'В этой категории задач нет' : 'Список пока пуст'}
        </p>
        <span className="empty-subtext">
          {hasAnyTodos
            ? 'Попробуйте выбрать другой фильтр'
            : 'Добавьте новую цель или задачу с помощью формы выше'}
        </span>
      </div>
    );
  }

  return (
    <ul className="todo-list" aria-label="Список задач">
      {items.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  );
}

export default memo(TodoList);