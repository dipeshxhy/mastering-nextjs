import { CheckCircle } from 'lucide-react';
import TodoForm from '../components/web/TodoForm';
import TodoList from '../components/web/TodoList';

export default function Home() {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-zinc-950 p-6 sm:p-12 md:p-24">
      <main className="w-full max-w-2xl mx-auto space-y-8">
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
              <CheckCircle size={24} fontWeight={'bold'} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              Quest Log
            </h1>
          </div>
          <p className="text-muted-foreground dark:text-zinc-400">
            Organize your daily tasks and achieve your goals
          </p>
        </header>
        <section className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-2xl p-6 shadow-md">
          <TodoForm />
          <TodoList />
        </section>
        <footer className="text-center pt-8 border-t border-slate-200 dark:border-zinc-800">
          <p className="text-xs text-muted-foreground dark:text-zinc-400">
            Built with ❤️ using Next.js 16 App Router and TypeScript
          </p>
        </footer>
      </main>
    </div>
  );
}
