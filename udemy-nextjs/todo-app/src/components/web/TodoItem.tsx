import React from 'react';
import { ITodo } from '@/schemas/todo-schema';
interface TodoProps {
  todo: ITodo;
}
export default function TodoItem({ todo }: TodoProps) {
  return (
    <div>
      <h1>{todo.title}</h1>
    </div>
  );
}
