import { UploadApiResponse } from 'cloudinary';
import cloudinary from '../config/cloudinary.js';

export const uploadImage = (
    file: Express.Multer.File
): Promise<UploadApiResponse> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'smartstock/products',
                resource_type: 'image'
            },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }

                if (!result) {
                    reject(new Error('Image upload failed.'));
                    return;
                }

                resolve(result);
            }
        );

        uploadStream.end(file.buffer);
    });
};

export const deleteImage = async (
    publicId: string
): Promise<void> => {
    await cloudinary.uploader.destroy(publicId);
};