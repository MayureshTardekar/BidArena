import { PrismaClient } from '@prisma/client';
import { Router, Request, Response } from 'express';
import { mockAuctions } from './mock-data';
import { authenticate } from './middleware/auth';
import { hashPassword } from './services/auth';
import { validate } from './middleware/validate';
import { asyncHandler } from './middleware/errorHandler';
import { createAuctionSchema, updateAuctionSchema, placeBidSchema, getAuctionsSchema } from './validators/auction.validator';
import { strictLimiter } from './middleware/rateLimit';

const router = Router();
const prisma = new PrismaClient();

// Helper: Seed data if empty
const seedIfEmpty = async () => {
    const count = await prisma.auction.count();
    if (count === 0) {
        console.log('🌱 Seeding database with demo data...');

        // Create demo user
        const hashedPassword = await hashPassword('demo123');
        const demoUser = await prisma.user.create({
            data: {
                email: 'demo@bidarena.com',
                username: 'demo_user',
                password: hashedPassword,
                name: 'Demo User',
                reputation: 100
            }
        });

        // Create demo auctions
        for (const auction of mockAuctions) {
            await prisma.auction.create({
                data: {
                    type: auction.type,
                    title: auction.title,
                    description: auction.description,
                    imageUrl: auction.imageUrl,
                    startPrice: auction.startPrice,
                    reservePrice: auction.reservePrice,
                    minIncrement: auction.minIncrement,
                    currentBid: auction.currentBid,
                    status: auction.status,
                    startTime: new Date(auction.startTime),
                    endTime: new Date(auction.endTime),
                    creatorId: demoUser.id
                } as any
            });
        }
        console.log('✅ Seeding complete!');
    }
};

// Run seed on first import (lazy way)
seedIfEmpty();

// GET /auctions
// Get list of auctions with optional filtering and pagination
router.get('/auctions', validate(getAuctionsSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { 
            status, 
            categoryId,
            auctionType,
            minPrice,
            maxPrice,
            search,
            sort = 'createdAt',
            order = 'desc',
            limit = '50', 
            offset = '0' 
        } = req.query;

        // Build where clause dynamically based on query parameters
        const where: any = {};
        
        // Filter by status (ACTIVE, ENDED, SETTLED)
        if (status) {
            where.status = status as string;
        }
        
        // Filter by category
        if (categoryId) {
            where.categoryId = categoryId as string;
        }
        
        // Filter by auction type
        if (auctionType) {
            where.auctionType = auctionType as string;
        }
        
        // Search by title or description
        // MongoDB with Prisma: Use contains for text search (case-sensitive)
        // For case-insensitive, we'll filter in memory or use MongoDB text index
        if (search) {
            where.OR = [
                { title: { contains: search as string } },
                { description: { contains: search as string } }
            ];
        }
        
        // Filter by price range
        if (minPrice || maxPrice) {
            where.currentBid = {};
            if (minPrice) {
                where.currentBid.gte = minPrice as string;
            }
            if (maxPrice) {
                where.currentBid.lte = maxPrice as string;
            }
        }

        // Determine sort order
        const sortOrder = order === 'asc' ? 'asc' : 'desc';
        let orderBy: any = { createdAt: sortOrder };
        
        // Handle different sort options
        switch (sort) {
            case 'price':
                orderBy = { currentBid: sortOrder };
                break;
            case 'ending':
                orderBy = { endTime: 'asc' }; // Ending soon first
                break;
            case 'views':
                orderBy = { views: sortOrder };
                break;
            case 'bids':
                // This would require aggregation, using createdAt as fallback
                orderBy = { createdAt: sortOrder };
                break;
            default:
                orderBy = { createdAt: sortOrder };
        }

        // Fetch auctions with pagination
        const auctions = await prisma.auction.findMany({
            where,
            take: parseInt(limit as string),
            skip: parseInt(offset as string),
            include: { 
                creator: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        name: true,
                        avatar: true,
                        reputation: true,
                        isVerified: true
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
                // Include bid count
                _count: {
                    select: {
                        bids: true
                    }
                }
            },
            orderBy
        });

        // Get total count for pagination
        const totalCount = await prisma.auction.count({ where });

        res.json({
            auctions,
            total: totalCount,
            limit: parseInt(limit as string),
            offset: parseInt(offset as string)
        });
    } catch (error) {
        console.error('Get auctions error:', error);
        res.status(500).json({ error: 'Failed to fetch auctions' });
    }
}));

// GET /auctions/:id
// Get detailed information about a specific auction
router.get('/auctions/:id', asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        // Find auction with all related data
        const auction = await prisma.auction.findFirst({
            where: { id },
            include: { 
                creator: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        name: true,
                        avatar: true,
                        reputation: true,
                        isVerified: true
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
                // Include bid count for quick reference
                _count: {
                    select: {
                        bids: true
                    }
                }
            }
        });

        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        // Increment view count (async, don't wait for it)
        prisma.auction.update({
            where: { id },
            data: { views: { increment: 1 } }
        }).catch(err => console.error('Failed to increment views:', err));

        res.json(auction);
    } catch (error) {
        console.error('Get auction error:', error);
        res.status(500).json({ error: 'Failed to fetch auction' });
    }
}));

// POST /auctions (Protected route)
// Create a new auction - requires authentication
router.post('/auctions', authenticate, validate(createAuctionSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { 
            title, 
            description, 
            imageUrl, 
            startPrice, 
            reservePrice, 
            minIncrement, 
            durationHours,
            categoryId,
            auctionType,
            buyNowPrice,
            hasReserve
        } = req.body;
        
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Validation: Required fields
        if (!title || !startPrice || !minIncrement || !durationHours) {
            return res.status(400).json({ 
                error: 'Title, start price, minimum increment, and duration are required' 
            });
        }

        // Validate price values (must be positive numbers)
        if (parseFloat(startPrice) <= 0 || parseFloat(minIncrement) <= 0) {
            return res.status(400).json({ 
                error: 'Start price and minimum increment must be greater than 0' 
            });
        }

        // Validate duration (must be at least 1 hour)
        if (durationHours < 1) {
            return res.status(400).json({ 
                error: 'Auction duration must be at least 1 hour' 
            });
        }

        // Validate reserve price if provided
        if (hasReserve && reservePrice && parseFloat(reservePrice) <= parseFloat(startPrice)) {
            return res.status(400).json({ 
                error: 'Reserve price must be higher than start price' 
            });
        }

        // Validate buy now price if provided
        if (buyNowPrice && parseFloat(buyNowPrice) <= parseFloat(startPrice)) {
            return res.status(400).json({ 
                error: 'Buy Now price must be higher than start price' 
            });
        }

        // Calculate auction end time
        const startTime = new Date();
        const endTime = new Date(startTime.getTime() + durationHours * 60 * 60 * 1000);

        // Create auction with all provided fields
        const newAuction = await prisma.auction.create({
            data: {
                type: 'ENGLISH', // Default auction type
                title,
                description: description || '',
                imageUrl: imageUrl || 'https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6',
                startPrice,
                reservePrice: reservePrice || startPrice, // Default to start price if not provided
                minIncrement,
                startTime,
                endTime,
                status: 'ACTIVE',
                currentBid: '0',
                creatorId: userId,
                // New fields
                categoryId: categoryId || null,
                auctionType: auctionType || 'STANDARD',
                buyNowPrice: buyNowPrice || null,
                hasReserve: hasReserve || false,
                views: 0,
                featured: false
            }
        });

        // Return created auction with creator info
        const auctionWithCreator = await prisma.auction.findUnique({
            where: { id: newAuction.id },
            include: {
                creator: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        name: true,
                        reputation: true
                    }
                },
                category: true
            }
        });

        res.status(201).json(auctionWithCreator);
    } catch (error) {
        console.error('Create auction error:', error);
        res.status(500).json({ error: 'Failed to create auction' });
    }
}));

// POST /auctions/:id/bids (Protected route)
// Place a bid on an auction - requires authentication
router.post('/auctions/:id/bids', authenticate, strictLimiter, validate(placeBidSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { amount, isAutoBid, maxAmount } = req.body;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Validation: Amount is required
        if (!amount) {
            return res.status(400).json({ error: 'Bid amount is required' });
        }

        // Get auction with creator info
        const auction = await prisma.auction.findUnique({ 
            where: { id },
            include: { creator: true }
        });
        
        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        // Validation: User cannot bid on their own auction
        if (auction.creatorId === userId) {
            return res.status(400).json({ error: 'You cannot bid on your own auction' });
        }

        // Validation: Check if auction is still active
        if (auction.status !== 'ACTIVE') {
            return res.status(400).json({ error: 'Auction is not active' });
        }

        // Validation: Check if auction has ended
        if (new Date() > auction.endTime) {
            return res.status(400).json({ error: 'Auction has ended' });
        }

        // Validation: Bid must be higher than current bid
        const currentBidAmount = parseFloat(auction.currentBid);
        const bidAmount = parseFloat(amount);
        const minIncrement = parseFloat(auction.minIncrement);

        if (bidAmount <= currentBidAmount) {
            return res.status(400).json({ 
                error: `Bid must be higher than current bid of $${auction.currentBid}` 
            });
        }

        // Validation: Bid must meet minimum increment requirement
        const requiredMinimum = currentBidAmount + minIncrement;
        if (bidAmount < requiredMinimum) {
            return res.status(400).json({ 
                error: `Bid must be at least $${requiredMinimum} (current bid + minimum increment)` 
            });
        }

        // Validation: For auto-bid, maxAmount must be provided and higher than current bid
        if (isAutoBid && (!maxAmount || parseFloat(maxAmount) <= currentBidAmount)) {
            return res.status(400).json({ 
                error: 'Auto-bid requires a maximum amount higher than current bid' 
            });
        }

        // Transaction: Create bid AND update auction price atomically
        // This ensures data consistency - either both succeed or both fail
        const result = await prisma.$transaction(async (tx) => {
            // Get previous highest bidder (if any) for outbid notification
            const previousHighestBid = await tx.bid.findFirst({
                where: { auctionId: id },
                orderBy: { amount: 'desc' },
                include: { bidder: true }
            });

            // Create the bid
            const bid = await tx.bid.create({
                data: {
                    amount,
                    auctionId: id,
                    bidderId: userId,
                    isAutoBid: isAutoBid || false,
                    maxAmount: isAutoBid ? maxAmount : null
                },
                include: {
                    bidder: {
                        select: {
                            id: true,
                            email: true,
                            username: true,
                            name: true
                        }
                    }
                }
            });

            // Update auction current bid
            await tx.auction.update({
                where: { id },
                data: { 
                    currentBid: amount,
                    // Increment view count (optional - can be moved to separate endpoint)
                    views: { increment: 1 }
                }
            });

            // Notify previous highest bidder if they were outbid (async, don't wait)
            if (previousHighestBid && previousHighestBid.bidderId !== userId) {
                const { notifyOutbid, notifyNewBid } = await import('./services/notificationService');
                notifyOutbid(
                    previousHighestBid.bidderId,
                    id,
                    auction.title,
                    amount
                ).catch(err => console.error('Failed to send outbid notification:', err));
            }

            // Notify seller about new bid (async, don't wait)
            if (auction.creatorId !== userId) {
                const { notifyNewBid } = await import('./services/notificationService');
                notifyNewBid(
                    auction.creatorId,
                    id,
                    auction.title,
                    amount
                ).catch(err => console.error('Failed to send new bid notification:', err));
            }

            return bid;
        });

        // Return bid with bidder information
        res.status(201).json({
            id: result.id,
            amount: result.amount,
            isAutoBid: result.isAutoBid,
            maxAmount: result.maxAmount,
            bidder: result.bidder,
            timestamp: result.timestamp
        });
    } catch (error) {
        console.error('Place bid error:', error);
        res.status(500).json({ error: 'Failed to place bid' });
    }
}));

// GET /auctions/:id/bids
// Get all bids for a specific auction, ordered by amount (highest first)
router.get('/auctions/:id/bids', asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { limit = '50', offset = '0' } = req.query;

        // Fetch bids with pagination
        const bids = await prisma.bid.findMany({
            where: { auctionId: id },
            include: { 
                bidder: {
                    select: {
                        id: true,
                        email: true,
                        username: true,
                        name: true,
                        avatar: true,
                        reputation: true
                    }
                }
            },
            orderBy: [
                { amount: 'desc' },  // Highest bid first
                { timestamp: 'desc' }  // Then by time (most recent first for same amount)
            ],
            take: parseInt(limit as string),
            skip: parseInt(offset as string)
        });

        // Format bids for frontend consumption
        const formattedBids = bids.map(b => ({
            id: b.id,
            amount: b.amount,
            isAutoBid: b.isAutoBid,
            maxAmount: b.maxAmount,
            bidder: {
                id: b.bidder.id,
                email: b.bidder.email,
                username: b.bidder.username,
                name: b.bidder.name,
                avatar: b.bidder.avatar,
                reputation: b.bidder.reputation
            },
            timestamp: b.timestamp
        }));

        // Get total count for pagination
        const totalCount = await prisma.bid.count({
            where: { auctionId: id }
        });

        res.json({
            bids: formattedBids,
            total: totalCount,
            limit: parseInt(limit as string),
            offset: parseInt(offset as string)
        });
    } catch (error) {
        console.error('Get bids error:', error);
        res.status(500).json({ error: 'Failed to fetch bids' });
    }
}));

export default router;
