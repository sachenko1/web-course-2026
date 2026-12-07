import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const { type } = body;
    if (!name) return NextResponse.json({ error: 'Введите название категории' }, { status: 400 });
    if (type !== 'income' && type !== 'expense') {
      return NextResponse.json({ error: 'Некорректный тип категории' }, { status: 400 });
    }
    const info = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)').run(name, type);
    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}