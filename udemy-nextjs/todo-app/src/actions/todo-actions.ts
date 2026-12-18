'use server';

import { connectDB } from '../lib/db/db';
import Todo from '../lib/models/Todo';
import { ITodo, todoSchema } from '../schemas/todo-schema';

export async function addTodo(data: ITodo) {
  await connectDB();
  const result = todoSchema.safeParse(data);
  if (!result.success) {
    return { error: result.error.issues };
  }
  try {
    const newTodo = await Todo.create(data);

    return { success: true, todo: newTodo };
  } catch (error) {
    return { error: 'Error creating todo' };
  }
}

export async function getAllTodos() {
  await connectDB();
  try {
    const todos = await Todo.find().sort({ createdAt: -1 });
    return { success: true, todos };
  } catch (error) {
    return { error: 'Error fetching todos' };
  }
}
