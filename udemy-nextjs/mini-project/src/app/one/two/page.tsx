import Link from 'next/link';

export default function TwoPage() {
  return (
    <div>
      TwoPage
      <Link href={'/four'}>Redirect to four</Link>
    </div>
  );
}
