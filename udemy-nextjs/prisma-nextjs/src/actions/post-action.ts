'use server';

import { prisma } from '../lib/prisma';

export async function createPost(formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  if (!title) return;
  const post = await prisma.post.create({
    data: {
      title,
      content,
    },
  });
  return {
    success: true,
    post,
  };
}
export async function getAllPosts() {
  const posts = await prisma.post.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });
  return posts;
}
export async function getPostById(id: string) {
  const post = await prisma.post.findUnique({
    where: {
      id: id,
    },
  });
  return post;
}
export async function deletePost(id: string) {
  await prisma.post.delete({
    where: {
      id: id,
    },
  });
  return {
    message: 'post deleted successfully',
  };
}
export async function updatePost(id: string, formData: FormData) {
  const title = formData.get('title') as string;
  const content = formData.get('content') as string;
  if (!title) return;
  const updatedPost = await prisma.post.update({
    where: {
      id: id,
    },
    data: {
      title,
      content,
    },
  });
  return {
    success: true,
    updatePost,
  };
}
