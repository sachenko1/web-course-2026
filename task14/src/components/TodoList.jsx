import { memo } from 'react';
import TodoItem from './TodoItem.jsx';

function TodoList({ items, hasAnyTodos, onToggle, onDelete }) {
  if (!items.length) {
    return (
      <div className="empty-state">
        <p>{hasAnyTodos ? 'В этой категории задач нет' : 'Список пока пуст'}</p>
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