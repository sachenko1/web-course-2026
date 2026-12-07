import { useState, useRef, memo } from 'react';

function TodoForm({ onAdd }) {
  const [text, setText] = useState('');
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Пожалуйста, введите текст задачи');
      inputRef.current?.focus();
      return;
    }
    const addError = onAdd(trimmed, completed);
    if (addError) {
      setError(addError);
      inputRef.current?.focus();
      return;
    }
    setText('');
    setCompleted(false);
    setError('');
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit} noValidate>
      <div className="input-wrapper">
        <div className="input-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          id="todo-input"
          className={error ? 'input-error' : ''}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          placeholder="Что запланировано на сегодня?"
          autoComplete="off"
          aria-label="Новая задача"
        />
        <select
          className="dark-select"
          value={String(completed)}
          onChange={(e) => setCompleted(e.target.value === 'true')}
          aria-label="Статус задачи"
        >
          <option value="false">Активная</option>
          <option value="true">Выполненная</option>
        </select>
        <button type="submit" className="btn btn-primary" title="Добавить задачу">
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          <span>Добавить</span>
        </button>
      </div>
      <div className={`validation-msg ${error ? 'visible' : ''}`} role="alert" aria-live="polite">
        <svg className="warning-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span>{error}</span>
      </div>
    </form>
  );
}

export default memo(TodoForm);