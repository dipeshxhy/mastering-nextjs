'use server';

import { redirect } from 'next/navigation';
import { connectDB } from '../lib/db';
import Contact from '../lib/model/contact';
import { revalidatePath } from 'next/cache';

export async function handleContactForm(formData: FormData) {
  await connectDB();
  const name = formData.get('name');
  const email = formData.get('email');
  const message = formData.get('message');

  // create table in database
  const contact = await Contact.create({
    name,
    email,
    message,
  });
  redirect('/dashboard');
}

export async function updateStatus(id: string) {
  await connectDB();
  const contact = await Contact.findById(id);
  contact.status = 'resolved';
  await contact.save();
  revalidatePath('/dashboard');
}
