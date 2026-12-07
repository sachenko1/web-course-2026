const BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
  return data;
}

export const getCategories = () => request('/categories');

export const createCategory = (payload) =>
  request('/categories', { method: 'POST', body: JSON.stringify(payload) });

export const getTransactions = (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val) params.set(key, val);
  });
  const query = params.toString();
  return request(`/transactions${query ? `?${query}` : ''}`);
};

export const createTransaction = (payload) =>
  request('/transactions', { method: 'POST', body: JSON.stringify(payload) });

export const updateTransaction = (id, payload) =>
  request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(payload) });

export const deleteTransaction = (id) =>
  request(`/transactions/${id}`, { method: 'DELETE' });