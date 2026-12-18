import z from 'zod';

export const todoSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  completed: z.boolean().default(false),
});
export type ITodo = z.infer<typeof todoSchema>;
