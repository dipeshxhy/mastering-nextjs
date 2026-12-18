'use client';
import React from 'react';
import TodoItem from './TodoItem';
import { useQuery } from '@tanstack/react-query';
import { getAllTodos } from '../../actions/todo-actions';
import { Loader2 } from 'lucide-react';
import { ITodo } from '../../schemas/todo-schema';
interface Todo extends ITodo {
  _id: string;
}

export default function TodoList() {
  const { data, isPending, error } = useQuery({
    queryKey: ['todos'],
    queryFn: () => getAllTodos(),
  });
  if (isPending) {
    return (
      <div className="text-center py-8">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <p>Loading todos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-500">
        <p>Error loading todos</p>
      </div>
    );
  }
  return (
    <div className="space-y-1">
      {data?.todos?.map((todo: Todo) => (
        <TodoItem key={todo._id} todo={todo} />
      ))}
    </div>
  );
}
