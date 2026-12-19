import React from 'react';
import { createPost } from '../../actions/post-action';
import PostList from '../../components/PostList';

export default async function page() {
  return (
    <div className="max-w-md mx-auto border p-4 rounded-md shadow-md mt-24">
      <h1 className="text-xl font-bold mb-4">Create Post</h1>
      <form action={createPost} className="flex flex-col space-y-4">
        <input
          type="text"
          name="title"
          placeholder="Title"
          className="border border-gray-300 rounded-md p-2"
        />
        <textarea
          name="content"
          placeholder="Content"
          rows={5}
          cols={50}
          className="border border-gray-300 rounded-md p-2"
        />
        <button type="submit" className="bg-blue-500 text-white p-2 rounded-md">
          Create
        </button>
      </form>
      <PostList />
    </div>
  );
}
