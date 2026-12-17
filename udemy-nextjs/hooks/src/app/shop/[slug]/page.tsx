'use client';
import { useParams } from 'next/navigation';

export default function ShopSlugPage() {
  const params = useParams();
  console.log(params);

  return <div>This is slug page</div>;
}
