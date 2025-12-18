import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/notifications
 * Get all notifications for authenticated user
 * Protected route - requires authentication
 */
router.get('/', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { limit = '50', offset = '0', unreadOnly = 'false' } = req.query;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const where: any = {
            userId
        };

        // Filter unread only if requested
        if (unreadOnly === 'true') {
            where.read = false;
        }

        const notifications = await prisma.notification.findMany({
            where,
            orderBy: {
                createdAt: 'desc'
            },
            take: parseInt(limit as string),
            skip: parseInt(offset as string)
        });

        // Get unread count
        const unreadCount = await prisma.notification.count({
            where: {
                userId,
                read: false
            }
        });

        res.json({
            notifications,
            unreadCount,
            total: notifications.length
        });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ error: 'Failed to fetch notifications' });
    }
}));

/**
 * PUT /api/notifications/:id/read
 * Mark a notification as read
 * Protected route - requires authentication
 */
router.put('/:id/read', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Check if notification exists and belongs to user
        const notification = await prisma.notification.findFirst({
            where: {
                id,
                userId
            }
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        // Mark as read
        const updated = await prisma.notification.update({
            where: { id },
            data: { read: true }
        });

        res.json({ notification: updated });
    } catch (error) {
        console.error('Mark notification read error:', error);
        res.status(500).json({ error: 'Failed to update notification' });
    }
}));

/**
 * PUT /api/notifications/read-all
 * Mark all notifications as read
 * Protected route - requires authentication
 */
router.put('/read-all', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Mark all as read
        await prisma.notification.updateMany({
            where: {
                userId,
                read: false
            },
            data: {
                read: true
            }
        });

        res.json({ message: 'All notifications marked as read' });
    } catch (error) {
        console.error('Mark all read error:', error);
        res.status(500).json({ error: 'Failed to update notifications' });
    }
}));

/**
 * DELETE /api/notifications/:id
 * Delete a notification
 * Protected route - requires authentication
 */
router.delete('/:id', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Check if notification exists and belongs to user
        const notification = await prisma.notification.findFirst({
            where: {
                id,
                userId
            }
        });

        if (!notification) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        // Delete notification
        await prisma.notification.delete({
            where: { id }
        });

        res.json({ message: 'Notification deleted' });
    } catch (error) {
        console.error('Delete notification error:', error);
        res.status(500).json({ error: 'Failed to delete notification' });
    }
}));

export default router;

