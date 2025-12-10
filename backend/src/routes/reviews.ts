/**
 * Reviews Routes
 * 
 * Handles reviews and ratings after order completion:
 * - POST /reviews - Create review
 * - GET /reviews/user/:userId - Get user reviews
 * - GET /reviews/order/:orderId - Get order review
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

/**
 * POST /reviews
 * Create a review for a completed order
 */
router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { orderId, rating, comment } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Validation
    if (!orderId || !rating) {
      return res.status(400).json({ error: 'Order ID and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Find order and verify buyer
    const order = await prisma.order.findFirst({
      where: { id: orderId, buyerId: userId },
      include: {
        seller: {
          select: { id: true, username: true, reputation: true }
        },
        reviews: true
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if order is delivered
    if (order.orderStatus !== 'DELIVERED') {
      return res.status(400).json({ error: 'Can only review after order is delivered' });
    }

    // Check if review already exists
    if (order.reviews.length > 0) {
      return res.status(400).json({ error: 'Review already submitted for this order' });
    }

    // Create review
    const review = await prisma.review.create({
      data: {
        orderId,
        reviewerId: userId,
        revieweeId: order.sellerId,
        rating,
        comment: comment || null
      },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true
          }
        },
        reviewee: {
          select: {
            id: true,
            username: true,
            name: true
          }
        }
      }
    });

    // Update seller's reputation based on average rating
    const allReviews = await prisma.review.findMany({
      where: { revieweeId: order.sellerId },
      select: { rating: true }
    });

    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    const newReputation = Math.round(avgRating * 20); // 0-100 scale

    await prisma.user.update({
      where: { id: order.sellerId },
      data: { reputation: newReputation }
    });

    // Notify seller about new review
    const { createNotification } = await import('../services/notificationService');
    await createNotification({
      userId: order.sellerId,
      type: 'NEW_REVIEW',
      title: 'New Review Received!',
      message: `You received a ${rating}-star review: "${comment?.slice(0, 50) || 'No comment'}"`,
      link: `/orders/${orderId}`
    });

    res.status(201).json({
      success: true,
      review,
      message: 'Review submitted successfully'
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

/**
 * GET /reviews/user/:userId
 * Get all reviews for a user (as seller/reviewee)
 */
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { limit = '50', offset = '0' } = req.query;

    const reviews = await prisma.review.findMany({
      where: { revieweeId: userId },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true
          }
        },
        order: {
          select: {
            id: true,
            auction: {
              select: {
                id: true,
                title: true,
                imageUrl: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit as string),
      skip: parseInt(offset as string)
    });

    // Calculate stats
    const totalReviews = await prisma.review.count({
      where: { revieweeId: userId }
    });

    const ratingStats = await prisma.review.groupBy({
      by: ['rating'],
      where: { revieweeId: userId },
      _count: { rating: true }
    });

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    // Format rating distribution
    const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    ratingStats.forEach(stat => {
      ratingDistribution[stat.rating] = stat._count.rating;
    });

    res.json({
      reviews,
      stats: {
        total: totalReviews,
        averageRating: Math.round(avgRating * 10) / 10,
        distribution: ratingDistribution
      }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

/**
 * GET /reviews/order/:orderId
 * Get review for a specific order
 */
router.get('/order/:orderId', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { orderId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify user is part of the order
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        OR: [
          { buyerId: userId },
          { sellerId: userId }
        ]
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const review = await prisma.review.findFirst({
      where: { orderId },
      include: {
        reviewer: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true
          }
        },
        reviewee: {
          select: {
            id: true,
            username: true,
            name: true,
            avatar: true,
            reputation: true
          }
        }
      }
    });

    if (!review) {
      return res.json({
        exists: false,
        canReview: order.buyerId === userId && order.orderStatus === 'DELIVERED'
      });
    }

    res.json({
      exists: true,
      review
    });
  } catch (error) {
    console.error('Get order review error:', error);
    res.status(500).json({ error: 'Failed to fetch review' });
  }
});

export default router;
