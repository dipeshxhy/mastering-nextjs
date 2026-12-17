import Form from 'next/form';
import { createUser } from '../../actions/actions';
export default function page() {
  return (
    <div>
      <h2>Create User</h2>
      <Form action={createUser}>
        <label htmlFor="name">Name</label>
        <input type="text" name="name" id="name" />

        <label htmlFor="email">Email</label>
        <input type="email" name="email" id="email" />

        <label htmlFor="password">Password</label>
        <input type="password" name="password" id="password" />

        <button type="submit">Create</button>
      </Form>

      <div>
        <h1>Search Form</h1>
        <Form action={'/search'}>
          <label htmlFor="query">Query</label>
          <input type="text" name="query" id="query" placeholder="search post by id" />

          <button type="submit">Search</button>
        </Form>
      </div>
    </div>
  );
}
