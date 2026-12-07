'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function TransactionDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tx, setTx] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [txRes, catRes] = await Promise.all([
          fetch(`/api/transactions/${id}`),
          fetch('/api/categories'),
        ]);
        const txData = await txRes.json();
        const catData = await catRes.json();
        if (!txRes.ok) throw new Error(txData.error || 'Операция не найдена');
        setTx(txData);
        setAmount(String(txData.amount));
        setCategoryId(String(txData.category_id));
        setDate(txData.date);
        setComment(txData.comment || '');
        if (Array.isArray(catData)) setCategories(catData);
      } catch (err) {
        setError(err.message);
      }
    };
    if (id) load();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(amount),
          category_id: Number(categoryId),
          date,
          comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка обновления');
      setTx(data);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Ошибка удаления');
      router.push('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <header className="top-bar">
        <div>
          <h1 className="app-title">Операция #{id}</h1>
          <p className="app-subtitle">Детальный просмотр и управление</p>
        </div>
        <Link href="/" className="btn btn-ghost">
          ← На главную
        </Link>
      </header>

      {error && <div className="alert-box">{error}</div>}

      {!tx ? (
        !error && <div className="empty-state">Загрузка...</div>
      ) : editing ? (
        <form className="panel" onSubmit={handleUpdate} noValidate>
          <div className="tx-fields">
            <select
              className="field"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.type === 'income' ? 'Доход' : 'Расход'})
                </option>
              ))}
            </select>
            <input
              type="number"
              className="field"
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
              className="field"
              placeholder="Комментарий"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>
          <div className="actions-row">
            <button type="submit" className="btn btn-primary">
              Сохранить
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(false)}>
              Отмена
            </button>
          </div>
        </form>
      ) : (
        <div className="panel">
          <div className="detail-rows">
            <div className="detail-row">
              <span>Категория</span>
              <strong>{tx.category_name}</strong>
            </div>
            <div className="detail-row">
              <span>Тип</span>
              <strong>{tx.type === 'income' ? 'Доход' : 'Расход'}</strong>
            </div>
            <div className="detail-row">
              <span>Сумма</span>
              <strong className={`tx-amount ${tx.type}`}>
                {tx.type === 'income' ? '+' : '−'}
                {Number(tx.amount).toLocaleString('ru-RU')} ₽
              </strong>
            </div>
            <div className="detail-row">
              <span>Дата</span>
              <strong>{tx.date}</strong>
            </div>
            <div className="detail-row">
              <span>Комментарий</span>
              <strong>{tx.comment || '—'}</strong>
            </div>
          </div>
          <div className="actions-row">
            <button type="button" className="btn btn-primary" onClick={() => setEditing(true)}>
              Редактировать
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDelete}>
              Удалить
            </button>
          </div>
        </div>
      )}
    </>
  );
}