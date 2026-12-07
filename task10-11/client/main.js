import {
  getCategories,
  createCategory,
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from './api.js';
import {
  showAlert,
  renderCategorySelects,
  renderSummary,
  renderTransactions,
} from './ui.js';

const isEditable = (el) =>
  el instanceof HTMLElement && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');

const guard = (e, cond) => cond && e.preventDefault();

document.addEventListener('contextmenu', (e) => guard(e, !isEditable(e.target)));
document.addEventListener('selectstart', (e) => guard(e, !isEditable(e.target)));
document.addEventListener('dragstart', (e) => e.preventDefault());
document.addEventListener('copy', (e) => guard(e, !isEditable(document.activeElement)));
document.addEventListener('cut', (e) => guard(e, !isEditable(document.activeElement)));
document.addEventListener('keydown', (e) =>
  guard(
    e,
    (e.ctrlKey || e.metaKey) &&
      ['c', 'a', 'x', 'u', 's'].includes(e.key.toLowerCase()) &&
      !isEditable(document.activeElement)
  )
);

const FILTER_STORAGE_KEY = 'zen_money_filters_v1';

let categories = [];
let editingId = null;

const getSavedFilters = () => {
  try {
    return JSON.parse(localStorage.getItem(FILTER_STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};

const filters = {
  type: '',
  category_id: '',
  from: '',
  to: '',
  ...getSavedFilters(),
};

const txForm = document.getElementById('tx-form');
const txType = document.getElementById('tx-type');
const txCategory = document.getElementById('tx-category');
const txAmount = document.getElementById('tx-amount');
const txDate = document.getElementById('tx-date');
const txComment = document.getElementById('tx-comment');
const txFormTitle = document.getElementById('tx-form-title');
const txSubmitText = document.getElementById('tx-submit-text');
const txCancelBtn = document.getElementById('tx-cancel-btn');

const filterType = document.getElementById('filter-type');
const filterCategory = document.getElementById('filter-category');
const filterFrom = document.getElementById('filter-from');
const filterTo = document.getElementById('filter-to');

const todayStr = () => new Date().toISOString().slice(0, 10);

function resetTxForm() {
  editingId = null;
  txFormTitle.textContent = 'Новая операция';
  txSubmitText.textContent = 'Добавить операцию';
  txCancelBtn.classList.add('hidden');
  txAmount.value = '';
  txComment.value = '';
  txDate.value = todayStr();
}

function startEdit(tx) {
  editingId = tx.id;
  txFormTitle.textContent = 'Редактирование операции';
  txSubmitText.textContent = 'Сохранить';
  txCancelBtn.classList.remove('hidden');
  txType.value = tx.type;
  renderCategorySelects(categories, tx.type, filters.category_id);
  txCategory.value = String(tx.category_id);
  txAmount.value = tx.amount;
  txDate.value = tx.date;
  txComment.value = tx.comment || '';
}

async function loadData() {
  try {
    showAlert('');
    categories = await getCategories();
    renderCategorySelects(categories, txType.value, filters.category_id);
    const transactions = await getTransactions(filters);
    renderSummary(transactions);
    renderTransactions(transactions, startEdit, handleDelete);
  } catch (err) {
    showAlert(err.message);
  }
}

async function handleDelete(id) {
  try {
    showAlert('');
    await deleteTransaction(id);
    if (editingId === id) resetTxForm();
    await loadData();
  } catch (err) {
    showAlert(err.message);
  }
}

function syncFilterInputs() {
  filterType.value = filters.type;
  filterCategory.value = filters.category_id;
  filterFrom.value = filters.from;
  filterTo.value = filters.to;
}

function updateFilter(key, value) {
  filters[key] = value;
  localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters));
  loadData();
}

txType.addEventListener('change', () => {
  renderCategorySelects(categories, txType.value, filters.category_id);
});

txCancelBtn.addEventListener('click', resetTxForm);

txForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const amount = Number(txAmount.value);
  if (!Number.isFinite(amount) || amount <= 0) {
    showAlert('Введите сумму больше 0');
    return;
  }
  if (!txCategory.value) {
    showAlert('Выберите категорию');
    return;
  }
  if (!txDate.value) {
    showAlert('Выберите дату');
    return;
  }
  const payload = {
    amount,
    category_id: Number(txCategory.value),
    date: txDate.value,
    comment: txComment.value,
  };
  try {
    showAlert('');
    if (editingId) {
      await updateTransaction(editingId, payload);
    } else {
      await createTransaction(payload);
    }
    resetTxForm();
    await loadData();
  } catch (err) {
    showAlert(err.message);
  }
});

document.getElementById('cat-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const nameInput = document.getElementById('cat-name');
  const typeInput = document.getElementById('cat-type');
  const name = nameInput.value.trim();
  if (!name) {
    showAlert('Введите название категории');
    return;
  }
  try {
    showAlert('');
    await createCategory({ name, type: typeInput.value });
    nameInput.value = '';
    await loadData();
  } catch (err) {
    showAlert(err.message);
  }
});

filterType.addEventListener('change', (e) => updateFilter('type', e.target.value));
filterCategory.addEventListener('change', (e) => updateFilter('category_id', e.target.value));
filterFrom.addEventListener('change', (e) => updateFilter('from', e.target.value));
filterTo.addEventListener('change', (e) => updateFilter('to', e.target.value));

document.getElementById('filter-reset').addEventListener('click', () => {
  filters.type = '';
  filters.category_id = '';
  filters.from = '';
  filters.to = '';
  localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters));
  syncFilterInputs();
  loadData();
});

txDate.value = todayStr();
syncFilterInputs();
loadData();