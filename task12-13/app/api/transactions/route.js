import { NextResponse } from 'next/server';
import db from '@/lib/db';

function validateTransaction({ amount, category_id, date }) {
  const numAmount = Number(amount);
  const catId = Number(category_id);
  if (!Number.isFinite(numAmount) || numAmount <= 0) return 'Сумма должна быть больше 0';
  if (!Number.isInteger(catId) || catId <= 0) return 'Некорректная категория';
  if (!date || typeof date !== 'string') return 'Укажите дату';
  const category = db.prepare('SELECT id FROM categories WHERE id = ?').get(catId);
  if (!category) return 'Категория не найдена';
  return null;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('category_id');
    const type = searchParams.get('type');
    const from = searchParams.get('from');
    const to = searchParams.get('to');

    const conditions = [];
    const params = [];

    if (categoryId) {
      conditions.push('t.category_id = ?');
      params.push(Number(categoryId));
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
    return NextResponse.json(db.prepare(sql).all(...params));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const error = validateTransaction(body);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const { amount, category_id, date, comment = '' } = body;
    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(Number(amount), Number(category_id), date, String(comment).trim());

    const created = db
      .prepare('SELECT t.*, c.name AS category_name, c.type FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = ?')
      .get(info.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}