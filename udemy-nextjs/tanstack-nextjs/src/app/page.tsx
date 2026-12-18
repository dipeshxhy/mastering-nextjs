"use client";
import { useQuery } from '@tanstack/react-query';
import React from 'react'

export default function Home() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['users'],
    queryFn: () => fetch('https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1/public/randomusers?page=1&limit=10').then((res) => res.json())
  })
  if (isLoading) {
    return <div>Loading...</div>
  }
  if (error) {
    return <div>Error: {error.message}</div>
  }
  console.log(data.data.data)
  return (
    <div>
      <h1>Random Users</h1>
      <ul>
        {data?.data?.data?.length > 0 && data?.data?.data?.map((user: any) => (
          <li key={user.id}>{user.name.first} {user.name.last}</li>
        ))}
      </ul>
    </div>
  )
}
