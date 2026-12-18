import React from 'react';
import { getUsers } from '../../actions/action';
type User = {
  id: string;
  name: string;
  email: string;
  createAt: Date;
  updateAt: Date;
};
export default async function UserPage() {
  const data = await getUsers();
  return (
    <div>
      <h2>All users</h2>
      <ul>
        {data?.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
    </div>
  );
}
