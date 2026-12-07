import { memo } from 'react';

const FILTER_OPTIONS = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'completed', label: 'Завершённые' },
];

const SORT_OPTIONS = [
  { id: 'newest', label: 'Сначала новые' },
  { id: 'oldest', label: 'Сначала старые' },
  { id: 'alphaAsc', label: 'А → Я' },
  { id: 'alphaDesc', label: 'Я → А' },
];

function Filters({ filter, onFilterChange, sort, onSortChange }) {
  return (
    <div className="controls-left">
      <nav className="filter-group" aria-label="Фильтры">
        {FILTER_OPTIONS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={`filter-btn ${filter === id ? 'active' : ''}`}
            onClick={() => onFilterChange(id)}
          >
            {label}
          </button>
        ))}
      </nav>
      <select
        className="dark-select compact"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        aria-label="Сортировка"
      >
        {SORT_OPTIONS.map(({ id, label }) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default memo(Filters);