import Image from 'next/image';
import Link from 'next/link';
import { buttonVariants } from '../components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center flex-col">
      <Image width={400} height={300} src="/404.png" alt="404" />
      <div className="text-center">
        <h1 className="text-3xl font-bold">404 - Not Found</h1>
        <p className="text-md text-gray-500">The page you are looking for does not exits.</p>
        <Link className={buttonVariants('secondary')} href="/">
          Go back
        </Link>
      </div>
    </div>
  );
}
