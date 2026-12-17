'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get('query');
  const router = useRouter();
  const [data, setData] = useState([]);
  async function getdata() {
    const res = await fetch(`https://jsonplaceholder.typicode.com/posts?q=${query}`);
    const data = await res.json();
    setData(data);
  }
  console.log(data);
  useEffect(() => {
    getdata();
  }, [query]);
  return (
    <div>
      <button
        className="block px-2 py-1 bg-blue-600 text-white cursor-pointer capitalize"
        onClick={router.back}
      >
        go back
      </button>
      SeachPage for post {query}
      {data.map((item) => (
        <div className="p-4 bg-gray-500 text-white mb-3 max-w-md mx-auto" key={item.id}>
          {item.title}
        </div>
      ))}
    </div>
  );
}
