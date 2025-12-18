import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Auction Scheduler Service
 * 
 * This service handles automatic auction status updates:
 * - Checks for auctions that have ended
 * - Updates status from ACTIVE to ENDED
 * - Determines winners based on highest bid
 * - Creates orders for completed auctions
 * - Handles reserve price logic
 */

/**
 * Process a single auction that has ended
 * - Updates status to ENDED
 * - Determines winner (highest bidder)
 * - Checks if reserve price was met
 * - Creates order if auction was successful
 */
export async function processEndedAuction(auctionId: string): Promise<void> {
    try {
        // Test database connection first
        await prisma.$connect();
        
        // Get auction with all bids
        const auction = await prisma.auction.findUnique({
            where: { id: auctionId },
            include: {
                bids: {
                    orderBy: { amount: 'desc' },
                    take: 1, // Get highest bid
                    include: {
                        bidder: true
                    }
                },
                creator: true
            }
        });

        if (!auction) {
            console.error(`Auction ${auctionId} not found`);
            return;
        }

        // Skip if already processed
        if (auction.status !== 'ACTIVE') {
            return;
        }

        // Get highest bid
        const highestBid = auction.bids[0];

        // Check if reserve price was met
        const reservePrice = parseFloat(auction.reservePrice);
        const highestBidAmount = highestBid ? parseFloat(highestBid.amount) : 0;
        const reserveMet = highestBidAmount >= reservePrice;

        // Update auction status
        await prisma.auction.update({
            where: { id: auctionId },
            data: {
                status: reserveMet ? 'ENDED' : 'ENDED', // Both cases are ENDED, but we'll track differently
                winnerId: reserveMet && highestBid ? highestBid.bidderId : null
            }
        });

        // If reserve price was met and there's a winner, create order
        if (reserveMet && highestBid) {
            await createOrderForAuction(auction, highestBid);
            
            // Notify winner
            const { notifyAuctionWon } = await import('./notificationService');
            notifyAuctionWon(
                highestBid.bidderId,
                auctionId,
                auction.title,
                highestBid.amount
            ).catch(err => console.error('Failed to send win notification:', err));
        } else {
            // Reserve price not met - notify seller
            console.log(`Auction ${auctionId} ended but reserve price not met`);
            const { notifyAuctionEnded } = await import('./notificationService');
            notifyAuctionEnded(
                auction.creatorId,
                auctionId,
                auction.title,
                false
            ).catch(err => console.error('Failed to send end notification:', err));
        }

        // Notify seller
        const { notifyAuctionEnded } = await import('./notificationService');
        notifyAuctionEnded(
            auction.creatorId,
            auctionId,
            auction.title,
            reserveMet && !!highestBid
        ).catch(err => console.error('Failed to send end notification:', err));

        console.log(`✅ Processed ended auction: ${auctionId}`);
    } catch (error: any) {
        // Handle database connection errors gracefully
        const errorMessage = error?.message || String(error);
        const errorCode = error?.code;
        
        if (errorCode === 'P2010' || 
            error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2010' ||
            errorMessage?.includes('Server selection timeout') || 
            errorMessage?.includes('No available servers') ||
            errorMessage?.includes('fatal alert: InternalError')) {
            console.warn(`⚠️  Database connection unavailable - skipping auction ${auctionId}`);
            return;
        }
        // Only log non-connection errors
        if (errorCode !== 'P2010') {
            console.error(`Error processing auction ${auctionId}:`, errorMessage);
        }
    }
}

/**
 * Create an order for a completed auction
 * This is called when an auction ends successfully (reserve price met)
 */
async function createOrderForAuction(auction: any, winningBid: any): Promise<void> {
    try {
        // Check if order already exists
        const existingOrder = await prisma.order.findFirst({
            where: { auctionId: auction.id }
        });

        if (existingOrder) {
            console.log(`Order already exists for auction ${auction.id}`);
            return;
        }

        // Get buyer's address if available
        const buyer = await prisma.user.findUnique({
            where: { id: winningBid.bidderId },
            select: { address: true, city: true, state: true, zipCode: true, country: true }
        });

        // Create order
        const order = await prisma.order.create({
            data: {
                auctionId: auction.id,
                buyerId: winningBid.bidderId,
                sellerId: auction.creatorId,
                amount: winningBid.amount,
                paymentStatus: 'PENDING',
                orderStatus: 'PENDING',
                shippingAddress: buyer?.address || 'Address to be provided',
                shippingCity: buyer?.city || null,
                shippingState: buyer?.state || null,
                shippingZipCode: buyer?.zipCode || null,
                shippingCountry: buyer?.country || null
            }
        });

        console.log(`✅ Created order ${order.id} for auction ${auction.id}`);

        // Notifications are already sent in processEndedAuction function
        // - Buyer: "You won the auction! Please complete payment." (via notifyAuctionWon)
        // - Seller: "Your auction ended. Waiting for buyer payment." (via notifyAuctionEnded)
    } catch (error) {
        console.error(`Error creating order for auction ${auction.id}:`, error);
    }
}

/**
 * Find all auctions that should be ended (endTime has passed but status is still ACTIVE)
 */
export async function findEndedAuctions(): Promise<string[]> {
    try {
        // Test database connection first
        await prisma.$connect();
        
        const now = new Date();
        
        const endedAuctions = await prisma.auction.findMany({
            where: {
                status: 'ACTIVE',
                endTime: {
                    lte: now // endTime is less than or equal to now
                }
            },
            select: {
                id: true
            }
        });

        return endedAuctions.map(auction => auction.id);
    } catch (error: any) {
        // Handle database connection errors gracefully
        const errorMessage = error?.message || String(error);
        const errorCode = error?.code;
        
        if (errorCode === 'P2010' || 
            error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2010' ||
            errorMessage?.includes('Server selection timeout') || 
            errorMessage?.includes('No available servers') ||
            errorMessage?.includes('fatal alert: InternalError')) {
            console.warn('⚠️  Database connection unavailable - skipping auction status check');
            return [];
        }
        // Only log non-connection errors
        if (errorCode !== 'P2010') {
            console.error('Error finding ended auctions:', errorMessage);
        }
        return [];
    }
}

/**
 * Process all ended auctions
 * This is the main function called by the scheduler
 */
export async function processAllEndedAuctions(): Promise<void> {
    try {
        const endedAuctionIds = await findEndedAuctions();
        
        if (endedAuctionIds.length === 0) {
            return; // No auctions to process
        }

        console.log(`🔄 Processing ${endedAuctionIds.length} ended auction(s)...`);

        // Process each auction
        for (const auctionId of endedAuctionIds) {
            await processEndedAuction(auctionId);
        }

        console.log(`✅ Finished processing ${endedAuctionIds.length} auction(s)`);
    } catch (error: any) {
        // Handle database connection errors gracefully
        const errorMessage = error?.message || String(error);
        const errorCode = error?.code;
        
        if (errorCode === 'P2010' || 
            error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2010' ||
            errorMessage?.includes('Server selection timeout') || 
            errorMessage?.includes('No available servers') ||
            errorMessage?.includes('fatal alert: InternalError')) {
            console.warn('⚠️  Database connection unavailable - skipping auction processing');
            return;
        }
        // Only log non-connection errors
        if (errorCode !== 'P2010') {
            console.error('Error processing ended auctions:', errorMessage);
        }
    }
}

/**
 * Start the auction scheduler
 * This runs periodically to check and process ended auctions
 */
export function startAuctionScheduler(intervalMinutes: number = 1): NodeJS.Timeout {
    console.log(`⏰ Starting auction scheduler (checking every ${intervalMinutes} minute(s))...`);

    // Run immediately on start (non-blocking, with error handling)
    processAllEndedAuctions().catch(err => {
        console.warn('⚠️  Initial auction status check failed (non-critical):', err.message || err);
    });

    // Then run at specified interval
    const interval = setInterval(() => {
        processAllEndedAuctions().catch(err => {
            console.warn('⚠️  Scheduled auction status check failed (non-critical):', err.message || err);
        });
    }, intervalMinutes * 60 * 1000); // Convert minutes to milliseconds

    return interval;
}

/**
 * Stop the auction scheduler
 */
export function stopAuctionScheduler(interval: NodeJS.Timeout): void {
    clearInterval(interval);
    console.log('⏰ Auction scheduler stopped');
}

