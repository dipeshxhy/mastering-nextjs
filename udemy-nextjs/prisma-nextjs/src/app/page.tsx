import Link from 'next/link';
import { createUser } from '../actions/action';

export default async function page() {
  return (
    <form action={createUser} className="flex flex-col gap-4 p-4 shadow-lg m-4 w-1/2">
      <h1>Create User</h1>
      <input type="text" name="name" className="border p-2" />
      <input type="email" name="email" className="border p-2" />
      <button className="bg-blue-500 text-white p-2" type="submit">
        Create
      </button>
      <Link href="/users" className="bg-blue-500 text-white p-2">
        View All Users
      </Link>
    </form>
  );
}
