import { Prisma, PrismaClient } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { authenticate } from './middleware/auth';
import { asyncHandler } from './middleware/errorHandler';
import { strictLimiter } from './middleware/rateLimit';
import { validate } from './middleware/validate';
import { validateObjectId } from './middleware/validateObjectId';
import { mockAuctions } from './mock-data';
import { hashPassword } from './services/auth';
import { sanitizeDescription, sanitizeInput } from './utils/sanitize';
import { buyNowSchema, createAuctionSchema, getAuctionsSchema, placeBidSchema, updateAuctionSchema } from './validators/auction.validator';

const router = Router();
const prisma = new PrismaClient();

// Helper: Seed data if empty (with error handling)
export const seedIfEmpty = async () => {
    try {
        // Test database connection first
        await prisma.$connect();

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
    } catch (error: any) {
        // Don't crash server if seeding fails
        const errorMessage = error?.message || String(error);
        const errorCode = error?.code;

        if (errorCode === 'P2010' ||
            error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2010' ||
            errorMessage?.includes('Server selection timeout') ||
            errorMessage?.includes('No available servers') ||
            errorMessage?.includes('fatal alert: InternalError')) {
            console.warn('⚠️  Database seeding skipped - MongoDB connection unavailable');
            console.warn('   → Check DATABASE_URL and network connectivity.');
        } else {
            console.warn('⚠️  Seeding failed (non-critical):', errorMessage);
        }
    }
};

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
                title: sanitizeInput(title), // Sanitize title
                description: sanitizeDescription(description || ''), // Sanitize description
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

// PUT /auctions/:id (Protected route)
// Update an auction - requires authentication AND ownership
router.put('/auctions/:id', authenticate, validateObjectId('id'), validate(updateAuctionSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;
        const {
            title,
            description,
            imageUrl,
            categoryId,
            buyNowPrice
        } = req.body;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // CRITICAL: Verify auction exists and user owns it
        const auction = await prisma.auction.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { bids: true }
                }
            }
        });

        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        // CRITICAL: Authorization check - only owner can edit
        if (auction.creatorId !== userId) {
            return res.status(403).json({ error: 'You can only edit your own auctions' });
        }

        // CRITICAL: Cannot edit if auction has bids
        if (auction._count.bids > 0) {
            return res.status(400).json({
                error: 'Cannot edit auction that has received bids'
            });
        }

        // CRITICAL: Cannot edit if auction has ended
        if (auction.status !== 'ACTIVE') {
            return res.status(400).json({
                error: 'Cannot edit auction that is not active'
            });
        }

        // Update only provided fields
        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
        if (categoryId !== undefined) updateData.categoryId = categoryId || null;
        if (buyNowPrice !== undefined) {
            // Validate buy now price
            if (buyNowPrice && parseFloat(buyNowPrice) <= parseFloat(auction.startPrice)) {
                return res.status(400).json({
                    error: 'Buy Now price must be higher than start price'
                });
            }
            updateData.buyNowPrice = buyNowPrice || null;
        }

        const updatedAuction = await prisma.auction.update({
            where: { id },
            data: updateData,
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

        res.json(updatedAuction);
    } catch (error) {
        console.error('Update auction error:', error);
        res.status(500).json({ error: 'Failed to update auction' });
    }
}));

// DELETE /auctions/:id (Protected route)
// Delete an auction - requires authentication AND ownership
router.delete('/auctions/:id', authenticate, validateObjectId('id'), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // Find auction and verify ownership
        const auction = await prisma.auction.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { bids: true, orders: true }
                }
            }
        });

        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        // CRITICAL: Only owner can delete
        if (auction.creatorId !== userId) {
            return res.status(403).json({ error: 'You can only delete your own auctions' });
        }

        // CRITICAL: Cannot delete if auction has bids
        if (auction._count.bids > 0) {
            return res.status(400).json({
                error: 'Cannot delete auction that has received bids. You can cancel it instead.'
            });
        }

        // CRITICAL: Cannot delete if order exists
        if (auction._count.orders > 0) {
            return res.status(400).json({
                error: 'Cannot delete auction that has an associated order'
            });
        }

        // CRITICAL: Cannot delete if auction has ended and has winner
        if (auction.status === 'ENDED' && auction.winnerId) {
            return res.status(400).json({
                error: 'Cannot delete auction that has ended with a winner'
            });
        }

        // Delete auction (cascade will handle related records)
        await prisma.auction.delete({
            where: { id }
        });

        res.json({
            message: 'Auction deleted successfully',
            id
        });
    } catch (error) {
        console.error('Delete auction error:', error);
        res.status(500).json({ error: 'Failed to delete auction' });
    }
}));

// POST /auctions/:id/bids (Protected route)
// Place a bid on an auction - requires authentication
router.post('/auctions/:id/bids', authenticate, validateObjectId('id'), strictLimiter, validate(placeBidSchema), asyncHandler(async (req: Request, res: Response) => {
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

        const bidAmount = parseFloat(amount);

        // CRITICAL FIX: Move ALL validation INSIDE transaction to prevent race conditions
        // Use Serializable isolation level for highest protection
        const result = await prisma.$transaction(async (tx) => {
            // RE-CHECK auction status INSIDE transaction (with lock)
            const auction = await tx.auction.findUnique({
                where: { id },
                include: { creator: true }
            });

            // Re-validate everything INSIDE transaction
            if (!auction) {
                throw new Error('Auction not found');
            }

            if (auction.creatorId === userId) {
                throw new Error('You cannot bid on your own auction');
            }

            if (auction.status !== 'ACTIVE') {
                throw new Error('Auction is not active');
            }

            if (new Date() > auction.endTime) {
                throw new Error('Auction has ended');
            }

            // CRITICAL: Re-check current bid INSIDE transaction
            const currentBidAmount = parseFloat(auction.currentBid);
            const minIncrement = parseFloat(auction.minIncrement);

            if (bidAmount <= currentBidAmount) {
                throw new Error(`Bid must be higher than current bid of $${auction.currentBid}`);
            }

            const requiredMinimum = currentBidAmount + minIncrement;
            if (bidAmount < requiredMinimum) {
                throw new Error(`Bid must be at least $${requiredMinimum} (current bid + minimum increment)`);
            }

            // Validation: For auto-bid, maxAmount must be provided and higher than current bid
            if (isAutoBid && (!maxAmount || parseFloat(maxAmount) <= currentBidAmount)) {
                throw new Error('Auto-bid requires a maximum amount higher than current bid');
            }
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

            return { bid, auction };
        }, {
            isolationLevel: 'Serializable' // CRITICAL: Highest isolation level prevents race conditions
        });

        // Process auto-bids after successful bid placement (async, don't wait)
        // This will check if any users have active auto-bids and place automatic bids
        const { processAutoBids } = await import('./services/autoBidService');
        processAutoBids(id, parseFloat(amount), userId).catch((err: any) => {
            console.error('Auto-bid processing error (non-critical):', err);
        });

        // Return bid with bidder information
        // Explicitly cast result to any to bypass TS inferencing issue with isolationLevel wrapper
        const txResult = result as any;

        res.status(201).json({
            id: txResult.bid.id,
            amount: txResult.bid.amount,
            isAutoBid: txResult.bid.isAutoBid,
            maxAmount: txResult.bid.maxAmount,
            bidder: txResult.bid.bidder,
            timestamp: txResult.bid.timestamp
        });
    } catch (error: any) {
        console.error('Place bid error:', error);
        // Return user-friendly error messages
        const errorMessage = error.message || 'Failed to place bid';
        const statusCode = errorMessage.includes('not found') ? 404 :
            errorMessage.includes('cannot bid') ? 400 :
                errorMessage.includes('not active') ? 400 :
                    errorMessage.includes('ended') ? 400 :
                        errorMessage.includes('must be higher') ? 400 : 500;
        res.status(statusCode).json({ error: errorMessage });
    }
}));


// POST /auctions/:id/buy-now (Protected route)
// Buy auction immediately at Buy Now price
router.post('/auctions/:id/buy-now', authenticate, validateObjectId('id'), strictLimiter, validate(buyNowSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // CRITICAL FIX: Use Serializable transaction to prevent double purchases
        const result = await prisma.$transaction(async (tx) => {
            // Find auction with full details
            const auction = await tx.auction.findUnique({
                where: { id },
                include: {
                    creator: true,
                    bids: true
                }
            });

            if (!auction) {
                throw new Error('Auction not found');
            }

            // Validation
            if (auction.status !== 'ACTIVE') {
                throw new Error('Auction is not active');
            }

            if (auction.creatorId === userId) {
                throw new Error('You cannot buy your own auction');
            }

            if (!auction.buyNowPrice) {
                throw new Error('This auction does not have a Buy Now price');
            }

            // Create Order first (PENDING status)
            const order = await tx.order.create({
                data: {
                    buyerId: userId,
                    sellerId: auction.creatorId,
                    auctionId: id,
                    amount: auction.buyNowPrice,
                    status: 'PENDING',
                    paymentStatus: 'PENDING'
                }
            });

            // Update Auction status to ENDED and set winner
            // This prevents anyone else from bidding or buying
            await tx.auction.update({
                where: { id },
                data: {
                    status: 'ENDED',
                    winnerId: userId,
                    endTime: new Date(), // End immediately
                    currentBid: auction.buyNowPrice // Set final price
                }
            });

            return { order, auction };
        }, {
            isolationLevel: 'Serializable' // CRITICAL: Highest isolation level prevents race conditions
        });

        // Explicitly cast result to any to bypass TS inferencing issue with isolationLevel wrapper
        const txResult = result as any;

        // Notify seller about sale
        // const { notifyAuctionSold } = await import('./services/notificationService');
        // notifyAuctionSold(
        //     txResult.auction.creatorId,
        //     id,
        //     txResult.auction.title,
        //     txResult.auction.buyNowPrice
        // ).catch((err: any) => console.error('Failed to send sold notification:', err));

        // Notify buyer about purchase
        const { notifyAuctionWon } = await import('./services/notificationService');
        notifyAuctionWon(
            userId,
            id,
            txResult.auction.title,
            txResult.auction.buyNowPrice
        ).catch((err: any) => console.error('Failed to send won notification:', err));

        // Notify other bidders they lost
        const otherBidders = txResult.auction.bids
            .map((b: any) => b.bidderId)
            .filter((bidderId: string) => bidderId !== userId) // Exclude winner
            .filter((value: string, index: number, self: string[]) => self.indexOf(value) === index); // Unique

        if (otherBidders.length > 0) {
            // const { notifyAuctionLost } = await import('./services/notificationService');
            otherBidders.forEach((bidderId: string) => {
                // notifyAuctionLost(
                //     bidderId,
                //     id,
                //     txResult.auction.title,
                //     txResult.auction.buyNowPrice
                // ).catch((err: any) => console.error('Failed to send lost notification:', err));
            });
        }

        res.status(201).json({
            message: 'Auction purchased successfully',
            orderId: txResult.order.id,
            auctionId: id
        });
    } catch (error: any) {
        console.error('Buy Now error:', error);
        res.status(400).json({ error: error.message || 'Failed to purchase auction' });
    }
}));

// GET /auctions/:id/live
// Get live auction data (for real-time updates via polling)
router.get('/auctions/:id/live', validateObjectId('id'), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { lastBidId, lastUpdate } = req.query;

        // Get auction with latest bid
        const auction = await prisma.auction.findUnique({
            where: { id },
            include: {
                bids: {
                    orderBy: { timestamp: 'desc' },
                    take: 1,
                    include: {
                        bidder: {
                            select: {
                                id: true,
                                username: true,
                                name: true,
                                avatar: true
                            }
                        }
                    }
                },
                _count: {
                    select: { bids: true }
                }
            }
        });

        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        // Check if there's a new bid
        const latestBid = auction.bids[0];
        const hasNewBid = lastBidId && latestBid && latestBid.id !== lastBidId;
        const hasUpdate = lastUpdate && new Date(auction.updatedAt) > new Date(lastUpdate as string);

        res.json({
            auction: {
                id: auction.id,
                currentBid: auction.currentBid,
                status: auction.status,
                endTime: auction.endTime,
                updatedAt: auction.updatedAt
            },
            latestBid: latestBid || null,
            bidCount: auction._count.bids,
            hasUpdate: hasNewBid || hasUpdate || !lastBidId
        });
    } catch (error) {
        console.error('Get live auction error:', error);
        res.status(500).json({ error: 'Failed to fetch live auction data' });
    }
}));

// GET /auctions/:id/bids
// Get all bids for a specific auction, ordered by amount (highest first)
router.get('/auctions/:id/bids', validateObjectId('id'), asyncHandler(async (req: Request, res: Response) => {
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

// POST /auctions/:id/buy-now (Protected route)
// Buy Now - End auction immediately and create order
router.post('/auctions/:id/buy-now', authenticate, validateObjectId('id'), strictLimiter, validate(buyNowSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        // CRITICAL FIX: Move ALL validation INSIDE transaction to prevent race conditions
        const result = await prisma.$transaction(async (tx) => {
            // RE-CHECK auction INSIDE transaction
            const auction = await tx.auction.findUnique({
                where: { id },
                include: {
                    creator: true,
                    bids: {
                        orderBy: { amount: 'desc' },
                        take: 1
                    }
                }
            });

            // Re-validate INSIDE transaction
            if (!auction) {
                throw new Error('Auction not found');
            }

            if (auction.creatorId === userId) {
                throw new Error('You cannot buy your own auction');
            }

            if (auction.status !== 'ACTIVE') {
                throw new Error('Auction is not active');
            }

            if (new Date() > auction.endTime) {
                throw new Error('Auction has ended');
            }

            if (!auction.buyNowPrice) {
                throw new Error('Buy Now option is not available for this auction');
            }

            // Check if order already exists (race condition protection)
            const existingOrder = await tx.order.findFirst({
                where: { auctionId: id }
            });

            if (existingOrder) {
                throw new Error('Auction has already been purchased');
            }

            const buyNowPrice = parseFloat(auction.buyNowPrice);

            // End the auction immediately
            const updatedAuction = await tx.auction.update({
                where: { id },
                data: {
                    status: 'ENDED',
                    winnerId: userId,
                    currentBid: auction.buyNowPrice // Set current bid to buy now price
                }
            });

            // Get buyer's address if available
            const buyer = await tx.user.findUnique({
                where: { id: userId },
                select: { address: true, city: true, state: true, zipCode: true, country: true }
            });

            // Create order with Buy Now price
            const order = await tx.order.create({
                data: {
                    auctionId: id,
                    buyerId: userId,
                    sellerId: auction.creatorId,
                    amount: auction.buyNowPrice,
                    paymentStatus: 'PENDING',
                    orderStatus: 'PENDING',
                    shippingAddress: buyer?.address || 'Address to be provided',
                    shippingCity: buyer?.city || null,
                    shippingState: buyer?.state || null,
                    shippingZipCode: buyer?.zipCode || null,
                    shippingCountry: buyer?.country || null
                },
                include: {
                    auction: {
                        select: {
                            id: true,
                            title: true,
                            imageUrl: true
                        }
                    },
                    seller: {
                        select: {
                            id: true,
                            username: true,
                            name: true
                        }
                    }
                }
            });

            return { auction: updatedAuction, order };
        }, {
            isolationLevel: 'Serializable' // CRITICAL: Highest isolation level prevents race conditions
        });

        // Send notifications (async, don't wait)
        const { notifyAuctionWon, notifyAuctionEnded } = await import('./services/notificationService');

        // Notify buyer
        notifyAuctionWon(
            userId,
            id,
            result.auction.title,
            result.auction.buyNowPrice
        ).catch(err => console.error('Failed to send win notification:', err));

        // Notify seller
        notifyAuctionEnded(
            result.auction.creatorId,
            id,
            result.auction.title,
            true // Auction was sold
        ).catch(err => console.error('Failed to send end notification:', err));

        // Notify other bidders (if any) that auction ended
        const otherBidders = result.auction.bids
            .filter((bid: any) => bid.bidderId !== userId)
            .map((bid: any) => bid.bidderId);

        for (const bidderId of otherBidders) {
            notifyAuctionEnded(
                bidderId,
                id,
                result.auction.title,
                false // They didn't win
            ).catch(err => console.error('Failed to send notification:', err));
        }

        console.log(`✅ Buy Now completed for auction ${id} by user ${userId}`);

        // Return order and auction info
        res.status(200).json({
            message: 'Item purchased successfully!',
            orderId: result.order.id,
            auctionId: id
        });
    } catch (error: any) {
        console.error('Buy Now error:', error);

        // Handle transaction errors
        if (error.message === 'Auction has already been purchased') {
            return res.status(409).json({ error: error.message });
        }

        res.status(500).json({ error: error.message || 'Failed to process Buy Now' });
    }
}));

export default router;
