'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AddPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState('expense');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState('');
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('expense');
  const [error, setError] = useState('');

  const loadCategories = async () => {
    const res = await fetch('/api/categories');
    const data = await res.json();
    if (Array.isArray(data)) {
      setCategories(data);
      const first = data.find((c) => c.type === type);
      if (first) setCategoryId(String(first.id));
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const matchingCategories = categories.filter((c) => c.type === type);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    const first = categories.find((c) => c.type === nextType);
    setCategoryId(first ? String(first.id) : '');
  };

  const handleCreateTx = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          category_id: Number(categoryId),
          date,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: catName, type: catType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка создания категории');
      setCatName('');
      await loadCategories();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <header className="top-bar">
        <div>
          <h1 className="app-title">Новая запись</h1>
          <p className="app-subtitle">Добавление операции или категории</p>
        </div>
        <Link href="/" className="btn btn-ghost">
          ← На главную
        </Link>
      </header>

      {error && <div className="alert-box">{error}</div>}

      <div className="forms-grid">
        <form className="panel" onSubmit={handleCreateTx} noValidate>
          <h2 className="panel-title">Операция</h2>
          <div className="tx-fields">
            <select
              className="field"
              value={type}
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="expense">Расход</option>
              <option value="income">Доход</option>
            </select>
            <select
              className="field"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {matchingCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              className="field"
              placeholder="Сумма, ₽"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <input
              type="date"
              className="field"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <input
              type="text"
              className="field span-2"
              placeholder="Комментарий"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Сохранить операцию
          </button>
        </form>

        <form className="panel" onSubmit={handleCreateCategory} noValidate>
          <h2 className="panel-title">Новая категория</h2>
          <input
            type="text"
            className="field"
            placeholder="Название категории"
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
          />
          <select
            className="field"
            value={catType}
            onChange={(e) => setCatType(e.target.value)}
          >
            <option value="expense">Расход</option>
            <option value="income">Доход</option>
          </select>
          <button type="submit" className="btn btn-ghost">
            Создать категорию
          </button>
        </form>
      </div>
    </>
  );
}