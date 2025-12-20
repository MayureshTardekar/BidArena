/**
 * Auto-Bid Service
 * 
 * Handles automatic proxy bidding:
 * - When a new bid is placed, check for active auto-bids
 * - Automatically place higher bids for users with active auto-bids
 * - Continue until maxAmount is reached or user wins
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Process auto-bids after a new bid is placed
 * This function checks all active auto-bids and places automatic bids if needed
 * 
 * @param auctionId - The auction ID where bid was placed
 * @param newBidAmount - The amount of the new bid that was just placed
 * @param newBidderId - The user who placed the new bid (to avoid auto-bidding for themselves)
 */
export async function processAutoBids(
    auctionId: string,
    newBidAmount: number,
    newBidderId: string
): Promise<void> {
    try {
        // Get auction details
        const auction = await prisma.auction.findUnique({
            where: { id: auctionId },
            select: {
                id: true,
                title: true,
                currentBid: true,
                minIncrement: true,
                status: true,
                endTime: true,
                title: true // Added for notification usage
            }
        });

        if (!auction || auction.status !== 'ACTIVE') {
            return; // Auction not active, skip auto-bid processing
        }

        if (new Date() > auction.endTime) {
            return; // Auction ended, skip
        }

        const minIncrement = parseFloat(auction.minIncrement);
        const currentBidAmount = parseFloat(auction.currentBid);

        // Find all active auto-bids for this auction
        // Active auto-bid = has maxAmount > current bid, and bidder is not the one who just bid
        const activeAutoBids = await prisma.bid.findMany({
            where: {
                auctionId,
                isAutoBid: true,
                bidderId: { not: newBidderId }, // Don't auto-bid for the person who just bid
                maxAmount: { not: null }
            },
            include: {
                bidder: {
                    select: {
                        id: true,
                        email: true,
                        username: true
                    }
                }
            },
            orderBy: { maxAmount: 'desc' } // Process highest maxAmount first
        });

        // Process each active auto-bid
        for (const autoBid of activeAutoBids) {
            const maxAmount = parseFloat(autoBid.maxAmount!);

            // Check if auto-bid is still valid (maxAmount > current bid)
            if (maxAmount <= currentBidAmount) {
                continue; // Auto-bid max reached, skip
            }

            // Calculate next bid amount (current bid + minimum increment)
            const nextBidAmount = currentBidAmount + minIncrement;

            // Check if next bid would exceed maxAmount
            if (nextBidAmount > maxAmount) {
                continue; // Would exceed max, skip
            }

            // Check if this auto-bidder is already the highest bidder
            const highestBid = await prisma.bid.findFirst({
                where: { auctionId },
                orderBy: { amount: 'desc' },
                select: { bidderId: true, amount: true }
            });

            // If this auto-bidder is already highest, no need to bid again
            if (highestBid && highestBid.bidderId === autoBid.bidderId) {
                continue;
            }

            // Place automatic bid using transaction for safety
            try {
                await prisma.$transaction(async (tx) => {
                    // Re-check auction status inside transaction
                    const auctionCheck = await tx.auction.findUnique({
                        where: { id: auctionId },
                        select: { status: true, currentBid: true, endTime: true, minIncrement: true }
                    });

                    if (!auctionCheck || auctionCheck.status !== 'ACTIVE') {
                        throw new Error('Auction not active');
                    }

                    if (new Date() > auctionCheck.endTime) {
                        throw new Error('Auction ended');
                    }

                    const currentBid = parseFloat(auctionCheck.currentBid);
                    const minInc = parseFloat(auctionCheck.minIncrement);
                    const nextBid = currentBid + minInc;

                    // Double-check maxAmount
                    if (nextBid > maxAmount) {
                        throw new Error('Would exceed max amount');
                    }

                    // Check if someone else already bid higher
                    if (nextBid <= currentBid) {
                        throw new Error('Bid too low');
                    }

                    // Get previous highest bidder for notification
                    const previousHighest = await tx.bid.findFirst({
                        where: { auctionId },
                        orderBy: { amount: 'desc' },
                        include: { bidder: true }
                    });

                    // Create automatic bid
                    const autoBidPlaced = await tx.bid.create({
                        data: {
                            amount: nextBid.toString(),
                            auctionId,
                            bidderId: autoBid.bidderId,
                            isAutoBid: true,
                            maxAmount: autoBid.maxAmount // Keep original maxAmount
                        },
                        include: {
                            bidder: {
                                select: {
                                    id: true,
                                    username: true,
                                    email: true
                                }
                            }
                        }
                    });

                    // Update auction current bid
                    await tx.auction.update({
                        where: { id: auctionId },
                        data: { currentBid: nextBid.toString() }
                    });

                    // Notify previous highest bidder if they were outbid
                    if (previousHighest && previousHighest.bidderId !== autoBid.bidderId) {
                        const { notifyOutbid } = await import('./notificationService');
                        notifyOutbid(
                            previousHighest.bidderId,
                            auctionId,
                            auction.title || 'Auction',
                            nextBid.toString()
                        ).catch(err => console.error('Failed to send outbid notification:', err));
                    }

                    // Get auction title for notification
                    const auctionInfo = await tx.auction.findUnique({
                        where: { id: auctionId },
                        select: { title: true }
                    });

                    // Notify auto-bidder that their auto-bid was executed
                    const { createNotification } = await import('./notificationService');
                    await createNotification({
                        userId: autoBid.bidderId,
                        type: 'AUTO_BID_EXECUTED',
                        title: 'Auto-Bid Executed',
                        message: `Your auto-bid placed a bid of $${nextBid} on "${auctionInfo?.title || 'auction'}"`,
                        link: `/auction/${auctionId}`
                    }).catch(err => console.error('Failed to send auto-bid notification:', err));

                    console.log(`✅ Auto-bid executed: User ${autoBid.bidder.username} bid $${nextBid} on auction ${auctionId}`);

                    // Recursively process auto-bids for this new bid (in case other auto-bids need to respond)
                    // But only if this bid didn't exceed other auto-bids' maxAmount
                    // We'll let the next bid trigger this again to avoid infinite loops
                });

                // After successful auto-bid, check if we need to process more auto-bids
                // (in case multiple users have auto-bids and they need to compete)
                // This will be handled by the next manual bid or we can trigger it here
                // For now, we'll let subsequent bids trigger the process

            } catch (error: any) {
                // Log but don't fail - auto-bid might have been invalidated
                console.warn(`⚠️  Auto-bid failed for user ${autoBid.bidder.username}:`, error.message);
            }
        }

    } catch (error: any) {
        console.error('Error processing auto-bids:', error);
        // Don't throw - auto-bid processing failure shouldn't break the main bid flow
    }
}

/**
 * Get active auto-bid for a user on an auction
 */
export async function getUserAutoBid(auctionId: string, userId: string) {
    return await prisma.bid.findFirst({
        where: {
            auctionId,
            bidderId: userId,
            isAutoBid: true,
            maxAmount: { not: null }
        },
        orderBy: { timestamp: 'desc' }
    });
}

/**
 * Cancel/remove auto-bid for a user
 */
export async function cancelAutoBid(auctionId: string, userId: string): Promise<boolean> {
    try {
        // Note: We don't delete the bid, we just mark it as inactive
        // In a real system, you might want to add an 'active' field
        // For now, we'll just update the maxAmount to null or current bid
        const autoBid = await prisma.bid.findFirst({
            where: {
                auctionId,
                bidderId: userId,
                isAutoBid: true
            },
            orderBy: { timestamp: 'desc' }
        });

        if (!autoBid) {
            return false;
        }

        // Get current auction bid
        const auction = await prisma.auction.findUnique({
            where: { id: auctionId },
            select: { currentBid: true }
        });

        if (!auction) {
            return false;
        }

        // Set maxAmount to current bid (effectively disabling auto-bid)
        await prisma.bid.update({
            where: { id: autoBid.id },
            data: {
                maxAmount: auction.currentBid // Set to current bid so it won't trigger
            }
        });

        return true;
    } catch (error) {
        console.error('Error canceling auto-bid:', error);
        return false;
    }
}
