// 'use client';
import React from 'react';
import Form from 'next/form';
import { updateStatus } from '@/actions/action';

export default function StatusButton({ id }: { id: string }) {
  const action = updateStatus.bind(null, id);
  return (
    <Form action={action}>
      <button className="mt-4 px-4 py-2 bg-green-600 rounded-md">Mark resolved</button>
    </Form>
  );
}
