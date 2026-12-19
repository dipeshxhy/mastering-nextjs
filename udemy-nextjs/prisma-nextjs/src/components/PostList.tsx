import { deletePost, getAllPosts } from '../actions/post-action';

export default async function PostList() {
  const posts = await getAllPosts();

  return (
    <div className="flex flex-col gap-4">
      {posts.map((post) => {
        const deletePostWithId = deletePost.bind(null, post.id);

        return (
          <div key={post.id} className="border border-gray-300 rounded-md p-2">
            <h1 className="font-bold">{post.title}</h1>
            <p className="text-gray-600">{post.content}</p>
            <form action={deletePostWithId}>
              <button type="submit" className="bg-red-500 text-white p-2 rounded-md">
                Delete
              </button>
            </form>
          </div>
        );
      })}
    </div>
  );
}
