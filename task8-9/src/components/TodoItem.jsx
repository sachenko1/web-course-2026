import { useState, memo } from 'react';

function TodoItem({ todo, onToggle, onDelete }) {
  const [removing, setRemoving] = useState(false);

  const handleRemove = () => {
    setRemoving(true);
    setTimeout(() => onDelete(todo.id), 240);
  };

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''} ${removing ? 'removing' : ''}`}>
      <div className="todo-content">
        <label className="custom-checkbox-wrapper" title="Отметить как выполненное">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => onToggle(todo.id)}
            aria-label={`Отметить задачу ${todo.text}`}
          />
          <div className="checkbox-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
        </label>
        <span className="todo-text">{todo.text}</span>
      </div>
      <button
        type="button"
        className="delete-btn"
        title="Удалить задачу"
        aria-label={`Удалить задачу ${todo.text}`}
        onClick={handleRemove}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
      </button>
    </li>
  );
}

export default memo(TodoItem);