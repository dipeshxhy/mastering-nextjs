'use server';

import { auth } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { uploadToCloudinary } from '@/lib/cloudinary';
import { Note } from '@/models/Note';
import { revalidatePath } from 'next/cache';

export type ActionState = { success: boolean; message: string } | null;

export async function createNote(prevState: ActionState, formData: FormData): Promise<ActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, message: 'Please sign in first.' };
  }

  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const subject = formData.get('subject') as string;
  const chapter = formData.get('chapter') as string;
  const file = formData.get('file') as File;

  if (!title || !description || !subject || !chapter || !file || file.size === 0) {
    return { success: false, message: 'All fields and a file are required.' };
  }

  try {
    await connectDB();
    const uploaded = await uploadToCloudinary(file);

    await Note.create({
      title,
      description,
      subject: subject.trim(),
      chapter: chapter.trim(),
      fileUrl: uploaded.url,
      fileType: uploaded.fileType,
      publicId: uploaded.publicId,
      author: session.user.id,
    });

    revalidatePath('/dashboard');
    return { success: true, message: 'Note uploaded successfully!' };
  } catch (error) {
    console.error(error);
    return { success: false, message: 'Failed to upload note.' };
  }
}
