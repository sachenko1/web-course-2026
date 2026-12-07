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

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const tx = db
      .prepare('SELECT t.*, c.name AS category_name, c.type FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = ?')
      .get(Number(id));
    if (!tx) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    return NextResponse.json(tx);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const numId = Number(id);
    const existing = db.prepare('SELECT id FROM transactions WHERE id = ?').get(numId);
    if (!existing) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });

    const body = await request.json();
    const error = validateTransaction(body);
    if (error) return NextResponse.json({ error }, { status: 400 });

    const { amount, category_id, date, comment = '' } = body;
    db.prepare('UPDATE transactions SET amount = ?, category_id = ?, date = ?, comment = ? WHERE id = ?')
      .run(Number(amount), Number(category_id), date, String(comment).trim(), numId);

    const updated = db
      .prepare('SELECT t.*, c.name AS category_name, c.type FROM transactions t JOIN categories c ON t.category_id = c.id WHERE t.id = ?')
      .get(numId);
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const numId = Number(id);
    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(numId);
    if (info.changes === 0) return NextResponse.json({ error: 'Операция не найдена' }, { status: 404 });
    return NextResponse.json({ deleted: numId });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}