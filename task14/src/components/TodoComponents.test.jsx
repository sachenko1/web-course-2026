import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import TodoForm from './TodoForm.jsx';
import TodoItem from './TodoItem.jsx';

afterEach(() => {
  cleanup();
});

describe('React-компоненты Todo-list', () => {
  it('TodoForm рендерит поле ввода и кнопку добавления', () => {
    render(<TodoForm onAdd={vi.fn()} />);
    expect(screen.getByPlaceholderText('Что запланировано на сегодня?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Добавить' })).toBeInTheDocument();
  });

  it('TodoForm вызывает onAdd с очищенным текстом и статусом при отправке', () => {
    const onAdd = vi.fn(() => '');
    render(<TodoForm onAdd={onAdd} />);

    const input = screen.getByPlaceholderText('Что запланировано на сегодня?');
    fireEvent.change(input, { target: { value: '  Сдать лабораторную 14  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('Сдать лабораторную 14', false);
    expect(input.value).toBe('');
  });

  it('TodoForm показывает ошибку при попытке добавить пустую задачу', () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} />);

    fireEvent.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Пожалуйста, введите текст задачи');
  });

  it('TodoItem вызывает onDelete с правильным id при клике на кнопку «Удалить»', () => {
    const onDelete = vi.fn();
    const todo = { id: 'task-42', text: 'Написать тесты', completed: false };
    render(<TodoItem todo={todo} onToggle={vi.fn()} onDelete={onDelete} />);

    fireEvent.click(screen.getByRole('button', { name: /Удалить задачу/i }));

    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith('task-42');
  });
});