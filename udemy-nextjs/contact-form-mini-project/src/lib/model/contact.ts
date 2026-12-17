import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    message: String,
    status: {
      type: String,
      enum: ['pending', 'resolved'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);

export default Contact;
