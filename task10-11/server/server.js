import express from 'express';
import cors from 'cors';
import db from './db.js';

const app = express();
app.use(cors());
app.use(express.json());

const validateTransaction = ({ amount, category_id, date }) => {
  const numAmount = Number(amount);
  const catId = Number(category_id);
  if (!Number.isFinite(numAmount) || numAmount <= 0) return 'Сумма должна быть больше 0';
  if (!Number.isInteger(catId) || catId <= 0) return 'Некорректная категория';
  if (!date || typeof date !== 'string') return 'Укажите дату';
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(catId);
  if (!category) return 'Категория не найдена';
  return null;
};

app.get('/categories', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/categories', (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const { type } = req.body;
    if (!name) return res.status(400).json({ error: 'Введите название категории' });
    if (type !== 'income' && type !== 'expense') return res.status(400).json({ error: 'Некорректный тип категории' });
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/transactions', (req, res) => {
  try {
    const { category_id, type, from, to } = req.query;
    const conditions = [];
    const params = [];
    if (category_id) {
      conditions.push('t.category_id = ?');
      params.push(Number(category_id));
    }
    if (type === 'income' || type === 'expense') {
      conditions.push('c.type = ?');
      params.push(type);
    }
    if (from) {
      conditions.push('t.date >= ?');
      params.push(from);
    }
    if (to) {
      conditions.push('t.date <= ?');
      params.push(to);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT t.id, t.amount, t.category_id, t.date, t.comment, c.name AS category_name, c.type
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      ${where}
      ORDER BY t.date DESC, t.id DESC
    `;
    res.json(db.prepare(sql).all(...params));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/transactions', (req, res) => {
  try {
    const error = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });
    const { amount, category_id, date, comment = '' } = req.body;
    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(Number(amount), Number(category_id), date, String(comment).trim());
    const created = db
      .prepare('SELECT t.*, c.name AS category_name, c.type FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = ?')
      .get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/transactions/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Операция не найдена' });
    const error = validateTransaction(req.body);
    if (error) return res.status(400).json({ error });
    const { amount, category_id, date, comment = '' } = req.body;
    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(Number(amount), Number(category_id), date, String(comment).trim(), id);
    const updated = db
      .prepare('SELECT t.*, c.name AS category_name, c.type FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = ?')
      .get(id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/transactions/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (info.changes === 0) return res.status(404).json({ error: 'Операция не найдена' });
    res.json({ deleted: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});