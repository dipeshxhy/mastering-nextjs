'use client';

import { useActionState, useEffect, useRef } from 'react';
import { createNote } from '@/actions/note-actions';
import { toast } from 'sonner';

export default function CreateNoteForm() {
  const [state, formAction, isPending] = useActionState(createNote, null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!state) return;
    if (state.success) {
      toast.success(state.message);
      formRef.current?.reset();
    } else {
      toast.error(state.message);
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="bg-white p-6 rounded-xl shadow-sm border space-y-4"
    >
      <h2 className="text-lg font-semibold">Upload New Note</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          type="text"
          name="title"
          placeholder="Note Title (e.g., Normalization Notes)"
          className="border rounded-lg p-2.5"
          required
        />
        <input
          type="text"
          name="subject"
          placeholder="Subject (e.g., DBMS, Operating Systems)"
          className="border rounded-lg p-2.5"
          required
        />
        <input
          type="text"
          name="chapter"
          placeholder="Chapter (e.g., Chapter 3)"
          className="border rounded-lg p-2.5"
          required
        />
        <input
          type="file"
          name="file"
          accept="image/*,application/pdf"
          className="border rounded-lg p-2 text-sm"
          required
        />
      </div>

      <textarea
        name="description"
        placeholder="Short summary of what this note covers..."
        rows={3}
        className="w-full border rounded-lg p-2.5"
        required
      />

      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium disabled:opacity-50"
      >
        {isPending ? 'Uploading...' : 'Upload Note'}
      </button>
    </form>
  );
}
