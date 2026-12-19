import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadToCloudinary(file: File) {
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  return new Promise<{ url: string; publicId: string; fileType: 'image' | 'pdf' }>(
    (resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'student-notes',
          resource_type: 'auto',
        },
        (error, result) => {
          if (error || !result) return reject(error);
          const isPdf = file.type === 'application/pdf' || result.format === 'pdf';
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            fileType: isPdf ? 'pdf' : 'image',
          });
        },
      );
      uploadStream.end(buffer);
    },
  );
}
