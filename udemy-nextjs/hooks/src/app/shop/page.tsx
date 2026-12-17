'use client';

import { useParams } from 'next/navigation';


export default function Shop() {
  const params = useParams();

  console.log(params);
  return (
    <div>
      <h1>Shop</h1>
      <p>
        Lorem ipsum dolor sit amet consectetur, adipisicing elit. Porro vero cum officiis aperiam
        autem! Dolorum, incidunt? Atque voluptates iure molestias?
      </p>
      <button>hello</button>

    </div>
  );
}
