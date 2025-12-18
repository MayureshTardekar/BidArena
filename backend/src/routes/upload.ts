/**
 * File Upload Routes
 * 
 * Handles image uploads for auctions
 * Currently using mock implementation - Cloudinary not configured yet
 */

import { Request, Response, Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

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
 * POST /upload
 * Upload an image file (MOCK - returns placeholder URL)
 * TODO: Configure Cloudinary for real uploads
 */
router.post('/', authenticate, upload.single('image'), asyncHandler(async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        // Mock upload - returns placeholder URL
        // TODO: Replace with actual Cloudinary upload when configured
        const imageUrl = `https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=800&auto=format&fit=crop&q=60`;

        res.json({
            success: true,
            imageUrl,
            message: 'Image uploaded successfully (mock)'
        });
    } catch (error: any) {
        console.error('Upload error:', error);
        res.status(500).json({ error: error.message || 'Failed to upload image' });
    }
}));

export default router;
