const formatMoney = (val) => `${Number(val).toLocaleString('ru-RU')} ₽`;

export function showAlert(message = '') {
  const box = document.getElementById('alert-box');
  box.textContent = message;
  box.classList.toggle('visible', Boolean(message));
}

export function renderCategorySelects(categories, selectedType, selectedFilterCat) {
  const txCatEl = document.getElementById('tx-category');
  const filterCatEl = document.getElementById('filter-category');

  const matching = categories.filter((c) => c.type === selectedType);
  txCatEl.innerHTML = matching
    .map((c) => `<option value="${c.id}">${c.name}</option>`)
    .join('');

  filterCatEl.innerHTML =
    '<option value="">Все категории</option>' +
    categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  filterCatEl.value = selectedFilterCat || '';
}

export function renderSummary(transactions) {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  document.getElementById('total-income').textContent = formatMoney(income);
  document.getElementById('total-expense').textContent = formatMoney(expense);
  document.getElementById('total-balance').textContent = formatMoney(income - expense);
}

export function renderTransactions(transactions, onEdit, onDelete) {
  const listEl = document.getElementById('tx-list');
  const emptyEl = document.getElementById('empty-state');

  emptyEl.classList.toggle('hidden', transactions.length > 0);
  listEl.innerHTML = '';

  transactions.forEach((tx) => {
    const li = document.createElement('li');
    li.className = 'tx-item';
    const sign = tx.type === 'income' ? '+' : '−';
    li.innerHTML = `
      <div class="tx-main">
        <div class="tx-top">
          <span class="tx-badge ${tx.type}"></span>
          <span class="tx-date">${tx.date}</span>
        </div>
        <span class="tx-comment"></span>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${tx.type}">${sign}${formatMoney(tx.amount)}</span>
        <button type="button" class="action-icon-btn edit" title="Редактировать" aria-label="Редактировать">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
          </svg>
        </button>
        <button type="button" class="action-icon-btn del" title="Удалить" aria-label="Удалить">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
    `;
    li.querySelector('.tx-badge').textContent = tx.category_name;
    const commentEl = li.querySelector('.tx-comment');
    if (tx.comment) {
      commentEl.textContent = tx.comment;
    } else {
      commentEl.remove();
    }
    li.querySelector('.edit').addEventListener('click', () => onEdit(tx));
    li.querySelector('.del').addEventListener('click', () => onDelete(tx.id));
    listEl.appendChild(li);
  });
}