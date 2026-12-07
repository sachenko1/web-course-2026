'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';

const formatMoney = (val) => `${Number(val).toLocaleString('ru-RU')} ₽`;

export default function HomePage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ type: '', category_id: '', from: '', to: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setCategories(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError('');
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params.set(k, v);
        });
        const query = params.toString();
        const res = await fetch(`/api/transactions${query ? `?${query}` : ''}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Ошибка загрузки');
        setTransactions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [filters]);

  const summary = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((s, t) => s + Number(t.amount), 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  const updateFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  return (
    <>
      <header className="top-bar">
        <div>
          <h1 className="app-title">Zen-Money</h1>
          <p className="app-subtitle">Учёт личных доходов и расходов</p>
        </div>
        <Link href="/add" className="btn btn-primary">
          + Новая операция
        </Link>
      </header>

      <section className="summary-grid">
        <div className="summary-box income">
          <span className="summary-label">Доходы</span>
          <strong className="summary-value">{formatMoney(summary.income)}</strong>
        </div>
        <div className="summary-box expense">
          <span className="summary-label">Расходы</span>
          <strong className="summary-value">{formatMoney(summary.expense)}</strong>
        </div>
        <div className="summary-box balance">
          <span className="summary-label">Баланс</span>
          <strong className="summary-value">{formatMoney(summary.balance)}</strong>
        </div>
      </section>

      {error && <div className="alert-box">{error}</div>}

      <section className="panel">
        <div className="filters-grid">
          <select
            className="field compact"
            value={filters.type}
            onChange={(e) => updateFilter('type', e.target.value)}
          >
            <option value="">Все типы</option>
            <option value="income">Доходы</option>
            <option value="expense">Расходы</option>
          </select>
          <select
            className="field compact"
            value={filters.category_id}
            onChange={(e) => updateFilter('category_id', e.target.value)}
          >
            <option value="">Все категории</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            className="field compact"
            value={filters.from}
            onChange={(e) => updateFilter('from', e.target.value)}
          />
          <input
            type="date"
            className="field compact"
            value={filters.to}
            onChange={(e) => updateFilter('to', e.target.value)}
          />
          <button
            type="button"
            className="btn btn-ghost compact"
            onClick={() => setFilters({ type: '', category_id: '', from: '', to: '' })}
          >
            Сброс
          </button>
        </div>
      </section>

      {loading ? (
        <div className="empty-state">Загрузка операций...</div>
      ) : !transactions.length ? (
        <div className="empty-state">Операций не найдено</div>
      ) : (
        <ul className="tx-list">
          {transactions.map((tx) => (
            <li key={tx.id} className="tx-item">
              <Link href={`/transaction/${tx.id}`} className="tx-link">
                <div className="tx-top">
                  <span className={`tx-badge ${tx.type}`}>{tx.category_name}</span>
                  <span className="tx-date">{tx.date}</span>
                </div>
                {tx.comment && <span className="tx-comment">{tx.comment}</span>}
              </Link>
              <div className="tx-right">
                <span className={`tx-amount ${tx.type}`}>
                  {tx.type === 'income' ? '+' : '−'}
                  {formatMoney(tx.amount)}
                </span>
                <Link href={`/transaction/${tx.id}`} className="btn btn-ghost compact">
                  Детали
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}