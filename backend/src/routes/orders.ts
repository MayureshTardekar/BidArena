/**
 * Orders Routes
 * 
 * Handles order management after auction ends:
 * - GET /orders - Get user orders (buyer/seller)
 * - GET /orders/:id - Get order details
 * - PUT /orders/:id/status - Update order status
 * - PUT /orders/:id/payment - Update payment status
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { validateObjectId } from '../middleware/validateObjectId';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /orders
 * Get all orders for the authenticated user (as buyer or seller)
 */
router.get('/', authenticate, asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { role = 'all', status } = req.query;

    // Build where clause
    let where: any = {};
    
    if (role === 'buyer') {
      where.buyerId = userId;
    } else if (role === 'seller') {
      where.sellerId = userId;
    } else {
      // All orders where user is buyer OR seller
      where.OR = [
        { buyerId: userId },
        { sellerId: userId }
      ];
    }

    // Filter by status if provided
    if (status) {
      where.orderStatus = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        auction: {
          select: {
            id: true,
            title: true,
            imageUrl: true,
            endTime: true
          }
        },
        buyer: {
          select: {
            id: true,
            username: true,
            name: true,
            // email: true, // Removed for security - prevents email harvesting
            avatar: true
          }
        },
        seller: {
          select: {
            id: true,
            username: true,
            name: true,
            // email: true, // Removed for security - prevents email harvesting
            avatar: true
          }
        },
        reviews: {
          select: {
            id: true,
            rating: true,
            comment: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ orders });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
}));

/**
 * GET /orders/:id
 * Get detailed order information
 */
router.get('/:id', authenticate, validateObjectId('id'), asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const order = await prisma.order.findFirst({
      where: {
        id,
        OR: [
          { buyerId: userId },
          { sellerId: userId }
        ]
      },
      include: {
        auction: {
          select: {
            id: true,
            title: true,
            description: true,
            imageUrl: true,
            startPrice: true,
            currentBid: true,
            endTime: true,
            category: true
          }
        },
        buyer: {
          select: {
            id: true,
            username: true,
            name: true,
            // email: true, // Removed for security - prevents email harvesting
            avatar: true,
            phone: true,
            address: true,
            city: true,
            state: true,
            zipCode: true,
            country: true
          }
        },
        seller: {
          select: {
            id: true,
            username: true,
            name: true,
            // email: true, // Removed for security - prevents email harvesting
            avatar: true,
            phone: true,
            reputation: true
          }
        },
        reviews: {
          include: {
            reviewer: {
              select: {
                id: true,
                username: true,
                name: true,
                avatar: true
              }
            }
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
}));

/**
 * PUT /orders/:id/status
 * Update order status (seller only for shipping updates)
 */
router.put('/:id/status', authenticate, validateObjectId('id'), asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { status, trackingNumber } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Valid status transitions
    const validStatuses = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Find order and verify ownership
    const order = await prisma.order.findFirst({
      where: {
        id,
        OR: [
          { buyerId: userId },
          { sellerId: userId }
        ]
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Only seller can mark as shipped
    if (status === 'SHIPPED' && order.sellerId !== userId) {
      return res.status(403).json({ error: 'Only seller can mark order as shipped' });
    }

    // Only buyer can mark as delivered
    if (status === 'DELIVERED' && order.buyerId !== userId) {
      return res.status(403).json({ error: 'Only buyer can mark order as delivered' });
    }

    // Update order
    const updateData: any = { orderStatus: status };
    if (trackingNumber) {
      updateData.trackingNumber = trackingNumber;
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        auction: {
          select: { id: true, title: true }
        },
        buyer: {
          select: { id: true, username: true }
        },
        seller: {
          select: { id: true, username: true }
        }
      }
    });

    // Send notification about status change
    const { createNotification } = await import('../services/notificationService');
    const notifyUserId = status === 'SHIPPED' ? order.buyerId : order.sellerId;
    
    await createNotification({
      userId: notifyUserId,
      type: 'ORDER_STATUS',
      title: 'Order Status Updated',
      message: `Order for "${updatedOrder.auction.title}" is now ${status.toLowerCase()}`,
      link: `/orders/${id}`
    });

    res.json(updatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
}));

/**
 * PUT /orders/:id/shipping
 * Update shipping address (buyer only, before payment)
 */
router.put('/:id/shipping', authenticate, validateObjectId('id'), asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { id } = req.params;
    const { shippingAddress, shippingCity, shippingState, shippingZipCode, shippingCountry } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Find order and verify buyer
    const order = await prisma.order.findFirst({
      where: { id, buyerId: userId }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.paymentStatus === 'PAID') {
      return res.status(400).json({ error: 'Cannot update shipping after payment' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        shippingAddress: shippingAddress || order.shippingAddress,
        shippingCity: shippingCity || order.shippingCity,
        shippingState: shippingState || order.shippingState,
        shippingZipCode: shippingZipCode || order.shippingZipCode,
        shippingCountry: shippingCountry || order.shippingCountry
      }
    });

    res.json(updatedOrder);
  } catch (error) {
    console.error('Update shipping error:', error);
    res.status(500).json({ error: 'Failed to update shipping address' });
  }
}));

export default router;
