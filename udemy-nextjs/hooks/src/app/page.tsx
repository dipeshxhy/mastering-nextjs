import React from 'react';
import { createTodo } from '@/actions/actions';

export default function page() {
  return (
    <div>
      <form action={createTodo}>
        <input
          type="text"
          name="title"
          placeholder="add title"
          className="text-gray-900 bg-white border-2 border-gray-200 rounded-lg px-4 py-2"
        />
        <button type="submit">submit</button>
      </form>
    </div>
  );
}
