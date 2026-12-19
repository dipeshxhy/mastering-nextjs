import { auth, signIn } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect('/dashboard');

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 space-y-6">
      <h1 className="text-3xl font-bold text-center">Student Notes Hub</h1>
      <p className="text-gray-600 text-center max-w-md">
        Sign in to upload, organize, and access your class notes by subject and chapter.
      </p>
      <div className="flex gap-4">
        <form
          action={async () => {
            'use server';
            await signIn('google', { redirectTo: '/dashboard' });
          }}
        >
          <button className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-medium">
            Continue with Google
          </button>
        </form>

        <form
          action={async () => {
            'use server';
            await signIn('github', { redirectTo: '/dashboard' });
          }}
        >
          <button className="bg-gray-900 text-white px-5 py-2.5 rounded-lg font-medium">
            Continue with GitHub
          </button>
        </form>
      </div>
    </main>
  );
}
