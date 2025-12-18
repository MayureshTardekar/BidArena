/**
 * File Upload Routes
 * 
 * Handles image uploads for auctions using Cloudinary
 * - POST /upload/image - Upload auction image
 */

import { v2 as cloudinary } from 'cloudinary';
import { Request, Response, Router } from 'express';
import multer from 'multer';
import streamifier from 'streamifier';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Configure multer for memory storage
const storage = multer.memoryStorage();

// File filter - only images
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images (JPEG, PNG, GIF, WebP) are allowed.'));
    }
};

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB max
    },
    fileFilter
});

/**
 * POST /upload/image
 * Upload an image to Cloudinary and return URL
 */
router.post('/image', authenticate, upload.single('image'), asyncHandler(async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Upload to Cloudinary using stream
        const streamUpload = (req: Request) => {
            return new Promise((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: 'bidarena_auctions',
                    },
                    (error, result) => {
                        if (result) {
                            resolve(result);
                        } else {
                            reject(error);
                        }
                    }
                );
                streamifier.createReadStream(req.file!.buffer).pipe(stream);
            });
        };

        const result: any = await streamUpload(req);

        res.json({
            imageUrl: result.secure_url,
            message: 'Image uploaded successfully'
        });

    } catch (error: any) {
        console.error('Image upload error:', error);
        res.status(500).json({ error: error.message || 'Failed to upload image' });
    }
}));

export default router;
