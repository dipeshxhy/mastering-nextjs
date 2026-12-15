import Link from 'next/link';

export default function TeamPage() {
  return (
    <div className="flex-1 bg-blue-600 items-center justify-center flex">
      <Link href={'/admin-dashboard/team-docs'}>go to teams docs</Link>
    </div>
  );
}
