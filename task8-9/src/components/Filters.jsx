import { useRef, useLayoutEffect, useEffect, useState, memo } from 'react';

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
  const btnRefs = useRef({});
  const [glider, setGlider] = useState({ width: 0, left: 0 });

  const updateGlider = () => {
    const activeBtn = btnRefs.current[filter];
    if (activeBtn) {
      setGlider({ width: activeBtn.offsetWidth, left: activeBtn.offsetLeft });
    }
  };

  useLayoutEffect(() => {
    updateGlider();
  }, [filter]);

  useEffect(() => {
    window.addEventListener('resize', updateGlider);
    document.fonts?.ready.then(updateGlider);
    return () => window.removeEventListener('resize', updateGlider);
  }, [filter]);

  return (
    <div className="controls-left">
      <nav className="filter-group" aria-label="Фильтры">
        <div
          className="filter-glider"
          style={{ width: `${glider.width}px`, transform: `translateX(${glider.left}px)` }}
        ></div>
        {FILTER_OPTIONS.map(({ id, label }) => (
          <button
            key={id}
            ref={(el) => { btnRefs.current[id] = el; }}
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