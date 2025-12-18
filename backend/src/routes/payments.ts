/**
 * Payments Routes
 * 
 * Mock payment gateway for college project:
 * - POST /payments/create - Create payment intent
 * - POST /payments/verify - Verify payment (mock)
 * - GET /payments/:orderId - Get payment status
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { validateObjectId } from '../middleware/validateObjectId';

const router = Router();
const prisma = new PrismaClient();

// Mock payment processing delay (1-3 seconds)
const mockPaymentDelay = () => new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

/**
 * POST /payments/create
 * Create a mock payment intent for an order
 */
router.post('/create', authenticate, asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { orderId } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID is required' });
    }

    // Find order and verify buyer
    const order = await prisma.order.findFirst({
      where: { id: orderId, buyerId: userId },
      include: {
        auction: {
          select: { id: true, title: true, imageUrl: true }
        },
        seller: {
          select: { id: true, username: true, name: true }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.paymentStatus === 'PAID') {
      return res.status(400).json({ error: 'Order is already paid' });
    }

    // Create mock payment intent
    const paymentIntent = {
      id: `pi_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      orderId: order.id,
      amount: order.amount,
      currency: 'USD',
      status: 'pending',
      createdAt: new Date(),
      auction: order.auction,
      seller: order.seller
    };

    res.json({
      success: true,
      paymentIntent,
      message: 'Payment intent created. Ready for mock payment.'
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({ error: 'Failed to create payment' });
  }
}));

/**
 * POST /payments/verify
 * Verify and process mock payment
 * In a real app, this would verify with Stripe/PayPal
 */
router.post('/verify', authenticate, asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { orderId, paymentIntentId, cardLast4 } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!orderId) {
      return res.status(400).json({ error: 'Order ID is required' });
    }

    // Find order and verify buyer
    const order = await prisma.order.findFirst({
      where: { id: orderId, buyerId: userId },
      include: {
        auction: {
          select: { id: true, title: true }
        },
        seller: {
          select: { id: true, username: true }
        }
      }
    });

    // CRITICAL FIX: Use transaction with conditional update to prevent double payment
    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Re-check payment status INSIDE transaction with full data
      const order = await tx.order.findFirst({
        where: { id: orderId, buyerId: userId },
        include: {
          auction: {
            select: { id: true, title: true }
          },
          seller: {
            select: { id: true, username: true }
          }
        }
      });

      if (!order) {
        throw new Error('Order not found');
      }

      if (order.paymentStatus === 'PAID') {
        throw new Error('Order is already paid');
      }

      // Simulate payment processing
      await mockPaymentDelay();

      // Mock: 95% success rate for demo purposes
      const paymentSuccess = Math.random() > 0.05;

      if (!paymentSuccess) {
        // Update order payment status to failed
        await tx.order.update({
          where: { id: orderId },
          data: { paymentStatus: 'FAILED' }
        });

        throw new Error('Payment declined. Please try again.');
      }

      // Update with condition (atomic) - only update if still PENDING
      const updated = await tx.order.update({
        where: { 
          id: orderId,
          paymentStatus: 'PENDING' // Only update if still pending
        },
        data: {
          paymentStatus: 'PAID',
          orderStatus: 'PAID',
          invoiceUrl: `/invoices/${orderId}.pdf` // Mock invoice URL
        }
      });

      return { order, updated };
    }, {
      isolationLevel: 'Serializable' // CRITICAL: Highest isolation level prevents race conditions
    });

    // Notify seller about payment
    const { createNotification } = await import('../services/notificationService');
    await createNotification({
      userId: updatedOrder.order.sellerId,
      type: 'PAYMENT_RECEIVED',
      title: 'Payment Received!',
      message: `Payment of $${updatedOrder.order.amount} received for "${updatedOrder.order.auction.title}"`,
      link: `/orders/${orderId}`
    }).catch(err => console.error('Failed to send payment notification:', err));

    res.json({
      success: true,
      order: updatedOrder.updated,
      receipt: {
        id: `rcpt_${Date.now()}`,
        orderId: updatedOrder.updated.id,
        amount: updatedOrder.updated.amount,
        cardLast4: cardLast4 || '4242',
        paidAt: new Date()
      },
      message: 'Payment successful!'
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ error: 'Failed to process payment' });
  }
}));

/**
 * GET /payments/:orderId
 * Get payment status for an order
 */
router.get('/:orderId', authenticate, validateObjectId('orderId'), asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { orderId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        OR: [
          { buyerId: userId },
          { sellerId: userId }
        ]
      },
      select: {
        id: true,
        amount: true,
        paymentStatus: true,
        invoiceUrl: true,
        createdAt: true,
        updatedAt: true
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json({
      orderId: order.id,
      amount: order.amount,
      status: order.paymentStatus,
      invoiceUrl: order.invoiceUrl,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    });
  } catch (error) {
    console.error('Get payment status error:', error);
    res.status(500).json({ error: 'Failed to fetch payment status' });
  }
}));

/**
 * GET /payments/:orderId/invoice
 * Generate mock invoice data
 */
router.get('/:orderId/invoice', authenticate, validateObjectId('orderId'), asyncHandler(async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { orderId } = req.params;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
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
            imageUrl: true
          }
        },
        buyer: {
          select: {
            id: true,
            username: true,
            name: true,
            email: true,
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
            email: true
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.paymentStatus !== 'PAID') {
      return res.status(400).json({ error: 'Invoice not available - order not paid' });
    }

    // Generate invoice data
    const invoice = {
      invoiceNumber: `INV-${order.id.slice(-8).toUpperCase()}`,
      orderId: order.id,
      createdAt: order.createdAt,
      paidAt: order.updatedAt,
      
      item: {
        title: order.auction.title,
        description: order.auction.description,
        imageUrl: order.auction.imageUrl
      },
      
      amount: order.amount,
      currency: 'USD',
      
      buyer: order.buyer,
      seller: order.seller,
      
      shippingAddress: {
        address: order.shippingAddress,
        city: order.shippingCity,
        state: order.shippingState,
        zipCode: order.shippingZipCode,
        country: order.shippingCountry
      },
      
      status: 'PAID'
    };

    res.json(invoice);
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({ error: 'Failed to generate invoice' });
  }
}));

export default router;
