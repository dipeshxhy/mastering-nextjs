import mongoose, { Schema, models } from 'mongoose';

const NoteSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    subject: { type: String, required: true },
    chapter: { type: String, required: true },
    fileUrl: { type: String, required: true },
    fileType: { type: String, enum: ['image', 'pdf'], required: true },
    publicId: { type: String, required: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export const Note = models.Note || mongoose.model('Note', NoteSchema);
