'use server';

import { prisma } from '../lib/prisma';

export async function createUser(formData: FormData) {
  const name = formData.get('name') as string;
  const email = formData.get('email') as string;

  if (!name || !email) return;
  const user = await prisma.user.create({
    data: {
      name,
      email,
    },
  });

  return {
    success: true,
    user,
  };
}

export async function getUsers() {
  const users = await prisma.user.findMany();

  return users;
}
