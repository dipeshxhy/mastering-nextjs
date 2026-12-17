import Link from "next/link";

export default function MatchNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#070B12] p-6 text-center">
      <h1 className="text-2xl font-bold text-white">Fixture Not Found</h1>
      <p className="max-w-md text-sm text-slate-400">
        The requested match telemetry could not be located in the PitchIQ dataset.
      </p>
      <Link
        href="/"
        className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
      >
        Return to Match Dashboard
      </Link>
    </main>
  );
}
