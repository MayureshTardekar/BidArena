import { PrismaClient } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/users/me/auctions
 * Get all auctions created by the authenticated user
 * Protected route - requires authentication
 */
router.get('/me/auctions', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get all auctions created by this user
        const auctions = await prisma.auction.findMany({
            where: {
                creatorId: userId
            },
            include: {
                creator: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        name: true,
                        avatar: true,
                        reputation: true
                    }
                },
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        icon: true
                    }
                },
                _count: {
                    select: {
                        bids: true
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        res.json({ auctions });
    } catch (error) {
        console.error('Get my auctions error:', error);
        res.status(500).json({ error: 'Failed to fetch auctions' });
    }
}));

/**
 * GET /api/users/me/bids
 * Get all auctions where the authenticated user has placed bids
 * Protected route - requires authentication
 */
router.get('/me/bids', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get all unique auctions where user has bid
        const bids = await prisma.bid.findMany({
            where: {
                bidderId: userId
            },
            include: {
                auction: {
                    include: {
                        creator: {
                            select: {
                                id: true,
                                email: true,
                                username: true,
                                name: true,
                                avatar: true,
                                reputation: true
                            }
                        },
                        category: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                icon: true
                            }
                        },
                        _count: {
                            select: {
                                bids: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                timestamp: 'desc'
            }
        });

        // Get unique auctions (user may have multiple bids on same auction)
        const auctionMap = new Map();
        bids.forEach(bid => {
            if (!auctionMap.has(bid.auctionId)) {
                auctionMap.set(bid.auctionId, bid.auction);
            }
        });

        const auctions = Array.from(auctionMap.values());

        res.json({ auctions });
    } catch (error) {
        console.error('Get my bids error:', error);
        res.status(500).json({ error: 'Failed to fetch bids' });
    }
}));

/**
 * GET /api/users/me/won
 * Get all auctions won by the authenticated user
 * Protected route - requires authentication
 */
router.get('/me/won', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get all auctions where user is the winner
        const auctions = await prisma.auction.findMany({
            where: {
                winnerId: userId,
                status: {
                    in: ['ENDED', 'SETTLED']
                }
            },
            include: {
                creator: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        name: true,
                        avatar: true,
                        reputation: true
                    }
                },
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        icon: true
                    }
                },
                _count: {
                    select: {
                        bids: true
                    }
                }
            },
            orderBy: {
                endTime: 'desc'
            }
        });

        res.json({ auctions });
    } catch (error) {
        console.error('Get won auctions error:', error);
        res.status(500).json({ error: 'Failed to fetch won auctions' });
    }
}));

/**
 * GET /api/users/me/watchlist
 * Get user's watchlist (saved auctions)
 * Protected route - requires authentication
 */
router.get('/me/watchlist', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Get all auctions in user's watchlist
        const watchlistItems = await prisma.watchlist.findMany({
            where: {
                userId
            },
            include: {
                auction: {
                    include: {
                        creator: {
                            select: {
                                id: true,
                                email: true,
                                username: true,
                                name: true,
                                avatar: true,
                                reputation: true
                            }
                        },
                        category: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                icon: true
                            }
                        },
                        _count: {
                            select: {
                                bids: true
                            }
                        }
                    }
                }
            },
            orderBy: {
                createdAt: 'desc'
            }
        });

        const auctions = watchlistItems.map(item => item.auction);

        res.json({ auctions });
    } catch (error) {
        console.error('Get watchlist error:', error);
        res.status(500).json({ error: 'Failed to fetch watchlist' });
    }
}));

/**
 * POST /api/users/me/watchlist/:auctionId
 * Add auction to watchlist
 * Protected route - requires authentication
 */
router.post('/me/watchlist/:auctionId', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { auctionId } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Check if auction exists
        const auction = await prisma.auction.findUnique({
            where: { id: auctionId }
        });

        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        // Check if already in watchlist
        const existing = await prisma.watchlist.findUnique({
            where: {
                userId_auctionId: {
                    userId,
                    auctionId
                }
            }
        });

        if (existing) {
            return res.status(400).json({ error: 'Auction already in watchlist' });
        }

        // Add to watchlist
        const watchlistItem = await prisma.watchlist.create({
            data: {
                userId,
                auctionId
            },
            include: {
                auction: true
            }
        });

        res.status(201).json({
            message: 'Added to watchlist',
            watchlistItem
        });
    } catch (error: any) {
        console.error('Add to watchlist error:', error);
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'Auction already in watchlist' });
        }
        res.status(500).json({ error: 'Failed to add to watchlist' });
    }
}));

/**
 * DELETE /api/users/me/watchlist/:auctionId
 * Remove auction from watchlist
 * Protected route - requires authentication
 */
router.delete('/me/watchlist/:auctionId', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { auctionId } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Remove from watchlist
        await prisma.watchlist.delete({
            where: {
                userId_auctionId: {
                    userId,
                    auctionId
                }
            }
        });

        res.json({ message: 'Removed from watchlist' });
    } catch (error: any) {
        console.error('Remove from watchlist error:', error);
        if (error.code === 'P2025') {
            return res.status(404).json({ error: 'Auction not in watchlist' });
        }
        res.status(500).json({ error: 'Failed to remove from watchlist' });
    }
}));

/**
 * GET /api/users/me/watchlist/:auctionId
 * Check if auction is in user's watchlist
 * Protected route - requires authentication
 */
router.get('/me/watchlist/:auctionId', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const { auctionId } = req.params;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const watchlistItem = await prisma.watchlist.findUnique({
            where: {
                userId_auctionId: {
                    userId,
                    auctionId
                }
            }
        });

        res.json({ isInWatchlist: !!watchlistItem });
    } catch (error) {
        console.error('Check watchlist error:', error);
        res.status(500).json({ error: 'Failed to check watchlist' });
    }
}));

/**
 * GET /api/users/reset-info
 * Get weekly balance reset information
 * Public route
 */
router.get('/reset-info', asyncHandler(async (req: Request, res: Response) => {
    const { getDaysUntilReset, getNextResetDate } = await import('../jobs/weeklyBalanceReset');
    
    const isEnabled = process.env.WEEKLY_RESET_ENABLED !== 'false';
    const resetAmount = parseInt(process.env.WEEKLY_RESET_AMOUNT || '100');
    const resetDay = parseInt(process.env.WEEKLY_RESET_DAY || '0');
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    res.json({
        enabled: isEnabled,
        resetAmount,
        resetDay: days[resetDay],
        daysUntilReset: getDaysUntilReset(),
        nextResetDate: getNextResetDate().toISOString()
    });
}));

/**
 * POST /api/users/claim
 * Claim daily demo funds ($10)
 * Protected route - requires authentication
 */
router.post('/claim', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Check if claimed today
        if (user.lastClaimedAt) {
            const lastClaimed = new Date(user.lastClaimedAt);
            const today = new Date();
            if (lastClaimed.getDate() === today.getDate() &&
                lastClaimed.getMonth() === today.getMonth() &&
                lastClaimed.getFullYear() === today.getFullYear()) {

                return res.status(400).json({
                    error: 'You have already claimed your daily funds. Please try again tomorrow.',
                    nextClaim: new Date(today.setHours(24, 0, 0, 0))
                });
            }
        }

        // Add funds to balance (from env or default $10)
        const claimAmount = parseInt(process.env.DAILY_CLAIM_AMOUNT || '10');
        const currentBalance = parseFloat(user.balance || "0");
        const newBalance = currentBalance + claimAmount;

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                balance: newBalance.toString(),
                lastClaimedAt: new Date()
            },
            select: {
                id: true,
                username: true,
                balance: true,
                lastClaimedAt: true
            }
        });

        res.json({
            message: `Successfully claimed $${claimAmount}!`,
            user: updatedUser
        });

    } catch (error) {
        console.error('Claim funds error:', error);
        res.status(500).json({ error: 'Failed to claim funds' });
    }
}));

/**
 * DELETE /api/users/me
 * Delete user's account and all associated data
 * Requires password confirmation for security
 */
router.delete('/me', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    const { password } = req.body;

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    // Get user and verify password
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    // Verify password for security
    const bcrypt = require('bcryptjs');
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid password' });
    }

    // Delete in correct order (due to relations)
    // 1. Delete notifications
    await prisma.notification.deleteMany({ where: { userId } });

    // 2. Delete watchlist items
    await prisma.watchlist.deleteMany({ where: { userId } });

    // 3. Delete reviews given by user
    await prisma.review.deleteMany({ where: { reviewerId: userId } });

    // 4. Delete user's bids
    await prisma.bid.deleteMany({ where: { bidderId: userId } });

    // 5. Handle auctions - set creatorId to null or delete if no bids
    // For safety, we'll cancel active auctions without bids
    await prisma.auction.updateMany({
        where: { creatorId: userId, status: 'ACTIVE' },
        data: { status: 'CANCELLED' }
    });

    // 6. Finally delete the user
    await prisma.user.delete({ where: { id: userId } });

    res.json({ message: 'Account deleted successfully' });
}));

/**
 * PUT /api/users/me/settings
 * Update user settings (anonymous mode, etc.)
 * Protected route - requires authentication
 */
router.put('/me/settings', authenticate, asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user?.userId;
    const { isAnonymous } = req.body;

    if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }

    const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { 
            isAnonymous: isAnonymous !== undefined ? isAnonymous : undefined 
        },
        select: { 
            id: true, 
            isAnonymous: true 
        }
    });

    res.json({ success: true, user: updatedUser });
}));

export default router;

