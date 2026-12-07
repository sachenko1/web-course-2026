import { memo } from 'react';

function Stats({ total, remaining, completed }) {
  return (
    <div className="todo-counter" aria-live="polite">
      <span className="stat-pill">Всего: <strong>{total}</strong></span>
      <span className="stat-pill">Осталось: <strong>{remaining}</strong></span>
      <span className="stat-pill accent">Готово: <strong>{completed}</strong></span>
    </div>
  );
}

export default memo(Stats);