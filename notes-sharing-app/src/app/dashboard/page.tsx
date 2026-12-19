import { auth, signOut } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { connectDB } from '@/lib/db';
import { Note } from '@/models/Note';
import CreateNoteForm from '@/components/CreateNoteForm';
import DashboardFilter from '@/components/DashboardFilter';

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect('/');

  await connectDB();
  const rawNotes = await Note.find({ author: session.user.id }).sort({ createdAt: -1 }).lean();

  const notes = rawNotes.map((note: any) => ({
    ...note,
    _id: note._id.toString(),
    author: note.author.toString(),
  }));

  return (
    <main className="max-w-6xl mx-auto p-6 space-y-8">
      <header className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Student Notes Dashboard</h1>
          <p className="text-sm text-gray-500">Welcome, {session.user.name}</p>
        </div>
        <form
          action={async () => {
            'use server';
            await signOut({ redirectTo: '/' });
          }}
        >
          <button className="border px-4 py-2 rounded-lg text-sm hover:bg-gray-100">
            Sign Out
          </button>
        </form>
      </header>

      <CreateNoteForm />

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Your Uploaded Notes</h2>
        <DashboardFilter notes={notes} />
      </section>
    </main>
  );
}
