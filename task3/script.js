let todos = [];
let currentFilter = 'all';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const validationMsg = document.getElementById('validation-msg');
const countRemainingEl = document.getElementById('count-remaining');
const countCompletedEl = document.getElementById('count-completed');
const filterBtns = document.querySelectorAll('.filter-btn');
const filterGlider = document.getElementById('filter-glider');
const emptyStateEl = document.getElementById('empty-state');

const guard = (e, cond) => cond && e.preventDefault();

document.addEventListener('contextmenu', e => guard(e, e.target !== todoInput));
document.addEventListener('keydown', e => guard(e,
  (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && document.activeElement !== todoInput
));

function updateFilterGlider() {
  const btn = document.querySelector('.filter-btn.active');
  if (btn && filterGlider) {
    filterGlider.style.width = `${btn.offsetWidth}px`;
    filterGlider.style.transform = `translateX(${btn.offsetLeft}px)`;
  }
}

function showValidationWarning(show, message = '') {
  const span = validationMsg.querySelector('span');
  if (span) span.textContent = message;
  validationMsg.classList.toggle('visible', show);
  todoInput.classList.toggle('input-error', show);
  if (show) todoInput.focus();
}

function addTodo(text) {
  const trimmed = text.trim();
  const msg = !trimmed ? 'Пожалуйста, введите текст задачи'
    : todos.some(t => t.text.toLowerCase() === trimmed.toLowerCase()) ? 'Такая задача уже есть в списке'
    : '';
  if (msg) { showValidationWarning(true, msg); return false; }
  showValidationWarning(false);
  todos.push({ id: Date.now(), text: trimmed, completed: false });
  render();
  return true;
}

const toggleTodo = id => {
  todos = todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  render();
};

function deleteTodoWithAnimation(id, li) {
  li.classList.add('removing');
  setTimeout(() => {
    todos = todos.filter(t => t.id !== id);
    render();
  }, 280);
}

function setFilter(filter) {
  currentFilter = filter;
  filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
  updateFilterGlider();
  render();
}

function updateCounters() {
  const completed = todos.filter(t => t.completed).length;
  countRemainingEl.textContent = todos.length - completed;
  countCompletedEl.textContent = completed;
}

function createTodoElement(todo, isVisible) {
  const li = document.createElement('li');
  li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
  li.dataset.id = String(todo.id);
  if (!isVisible) li.style.display = 'none';

  li.innerHTML = `
    <div class="todo-content">
      <label class="custom-checkbox-wrapper" title="Отметить как выполненное">
        <input type="checkbox" ${todo.completed ? 'checked' : ''} aria-label="Отметить задачу "${todo.text}"">
        <div class="checkbox-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
      </label>
      <span class="todo-text"></span>
    </div>
    <button type="button" class="delete-btn" title="Удалить задачу" aria-label="Удалить задачу "${todo.text}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
      </svg>
    </button>
  `;
  li.querySelector('.todo-text').textContent = todo.text;
  li.querySelector('input').addEventListener('change', () => toggleTodo(todo.id));
  li.querySelector('.delete-btn').addEventListener('click', () => deleteTodoWithAnimation(todo.id, li));
  return li;
}

function render() {
  emptyStateEl.classList.toggle('hidden', todos.length !== 0);

  const existingMap = new Map(Array.from(todoList.children).map(el => [el.dataset.id, el]));
  const activeIds = new Set(todos.map(t => String(t.id)));
  todoList.querySelectorAll('li').forEach(el => { if (!activeIds.has(el.dataset.id)) el.remove(); });

  todos.forEach(todo => {
    const isVisible = currentFilter === 'all'
      || (currentFilter === 'active' && !todo.completed)
      || (currentFilter === 'completed' && todo.completed);
    const strId = String(todo.id);

    if (existingMap.has(strId)) {
      const el = existingMap.get(strId);
      el.style.display = isVisible ? '' : 'none';
      el.classList.toggle('completed', todo.completed);
      const cb = el.querySelector('input[type="checkbox"]');
      if (cb && cb.checked !== todo.completed) cb.checked = todo.completed;
    } else {
      todoList.appendChild(createTodoElement(todo, isVisible));
    }
  });

  updateCounters();
}

todoForm.addEventListener('submit', e => {
  e.preventDefault();
  if (addTodo(todoInput.value)) todoInput.value = '';
});

todoInput.addEventListener('input', () => {
  if (validationMsg.classList.contains('visible')) showValidationWarning(false);
});

filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));
window.addEventListener('resize', updateFilterGlider);

render();
updateFilterGlider();