/**
 * File Upload Routes
 * 
 * Handles image uploads for auctions using Cloudinary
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
const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only image files are allowed'));
        }
        cb(null, true);
    }
});

/**
 * Upload image to Cloudinary
 */
const uploadToCloudinary = (buffer: Buffer): Promise<string> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'bidarena',
                resource_type: 'image'
            },
            (error: any, result: any) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.secure_url);
                }
            }
        );

        streamifier.createReadStream(buffer).pipe(uploadStream);
    });
};

/**
 * POST /upload
 * Upload an image file to Cloudinary
 */
router.post('/', authenticate, upload.single('image'), asyncHandler(async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Upload to Cloudinary
        const imageUrl = await uploadToCloudinary(req.file.buffer);

        res.json({
            success: true,
            imageUrl,
            message: 'Image uploaded successfully'
        });
    } catch (error: any) {
        console.error('Upload error:', error);
        res.status(500).json({ error: error.message || 'Failed to upload image' });
    }
}));

export default router;
