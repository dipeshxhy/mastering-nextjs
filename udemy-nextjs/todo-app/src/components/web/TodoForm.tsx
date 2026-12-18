'use client';
import { addTodo } from '@/actions/todo-actions';
import { useMutation } from '@tanstack/react-query';
import { PlusIcon } from 'lucide-react';
import Form from 'next/form';
import { useState } from 'react';
import { toast } from 'sonner';
import { ITodo } from '../../schemas/todo-schema';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

export default function TodoForm() {
  const [title, setTitle] = useState('');
  const mutation = useMutation({
    mutationFn: (data: ITodo) => addTodo(data),
    onSuccess: () => {
      toast.success('Todo added successfully');
      setTitle('');
    },
    onError: (error) => {
      toast.error('Failed to add todo');
    },
  });
  const handleSubmit = async () => {
    mutation.mutate({ title, completed: false });
  };
  return (
    <Form action={handleSubmit} className="flex gap-2 mb-8">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        name="title"
        placeholder="Add a todo"
        required
        disabled={mutation.isPending}
      />
      <Button type="submit" disabled={mutation.isPending}>
        <PlusIcon className="mr-2 h-4 w-4" />
        {mutation.isPending ? 'Adding...' : 'Add Todo'}
      </Button>
    </Form>
  );
}
