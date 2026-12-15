import Link from 'next/link';

export default function OnePage() {
  return (
    <div className="flex flex-col">
      <Link href={'/one/two'}>Redirect two page</Link>
      <Link href={'/three'}>Redirect three page</Link>
    </div>
  );
}
