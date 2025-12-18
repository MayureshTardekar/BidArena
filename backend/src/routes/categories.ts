import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/categories
 * Get all categories
 * Public endpoint
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
    try {
        const categories = await prisma.category.findMany({
            orderBy: {
                name: 'asc'
            },
            include: {
                _count: {
                    select: {
                        auctions: true
                    }
                }
            }
        });

        res.json({ categories });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
}));

/**
 * GET /api/categories/:id
 * Get a single category by ID
 * Public endpoint
 */
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: {
                        auctions: true
                    }
                }
            }
        });

        if (!category) {
            return res.status(404).json({ error: 'Category not found' });
        }

        res.json({ category });
    } catch (error) {
        console.error('Get category error:', error);
        res.status(500).json({ error: 'Failed to fetch category' });
    }
}));

/**
 * POST /api/categories
 * Create a new category (Admin only)
 * Protected route - requires authentication and admin role
 */
router.post('/', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Check if user is admin
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { isAdmin: true }
        });

        if (!user || !user.isAdmin) {
            return res.status(403).json({ error: 'Admin access required' });
        }

        const { name, description, icon } = req.body;

        // Validation
        if (!name) {
            return res.status(400).json({ error: 'Category name is required' });
        }

        // Generate slug from name
        const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

        // Check if category already exists
        const existing = await prisma.category.findFirst({
            where: {
                OR: [
                    { name },
                    { slug }
                ]
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'Category with this name or slug already exists' });
        }

        // Create category
        const category = await prisma.category.create({
            data: {
                name,
                slug,
                description: description || null,
                icon: icon || null
            }
        });

        res.status(201).json({ category });
    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({ error: 'Failed to create category' });
    }
}));

export default router;

