import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Notification Service
 * 
 * Handles creation of notifications for various events
 */

export interface NotificationData {
    userId: string;
    type: string;
    title: string;
    message: string;
    link?: string;
}

/**
 * Create a notification
 */
export async function createNotification(data: NotificationData): Promise<void> {
    try {
        await prisma.notification.create({
            data: {
                userId: data.userId,
                type: data.type,
                title: data.title,
                message: data.message,
                link: data.link || null
            }
        });
    } catch (error) {
        console.error('Failed to create notification:', error);
        // Don't throw - notifications are non-critical
    }
}

/**
 * Notify user when they are outbid
 */
export async function notifyOutbid(userId: string, auctionId: string, auctionTitle: string, newBid: string): Promise<void> {
    await createNotification({
        userId,
        type: 'OUTBID',
        title: 'You\'ve been outbid!',
        message: `Someone placed a higher bid of $${newBid} on "${auctionTitle}"`,
        link: `/auction/${auctionId}`
    });
}

/**
 * Notify user when they win an auction
 */
export async function notifyAuctionWon(userId: string, auctionId: string, auctionTitle: string, winningBid: string): Promise<void> {
    await createNotification({
        userId,
        type: 'WON_AUCTION',
        title: 'Congratulations! You won!',
        message: `You won the auction "${auctionTitle}" with a bid of $${winningBid}`,
        link: `/auction/${auctionId}`
    });
}

/**
 * Notify user when auction they bid on is ending soon
 */
export async function notifyAuctionEnding(userId: string, auctionId: string, auctionTitle: string): Promise<void> {
    await createNotification({
        userId,
        type: 'AUCTION_ENDING',
        title: 'Auction ending soon!',
        message: `The auction "${auctionTitle}" is ending soon. Don't miss out!`,
        link: `/auction/${auctionId}`
    });
}

/**
 * Notify seller when their auction receives a bid
 */
export async function notifyNewBid(sellerId: string, auctionId: string, auctionTitle: string, bidAmount: string): Promise<void> {
    await createNotification({
        userId: sellerId,
        type: 'NEW_BID',
        title: 'New bid on your auction!',
        message: `Your auction "${auctionTitle}" received a bid of $${bidAmount}`,
        link: `/auction/${auctionId}`
    });
}

/**
 * Notify seller when their auction ends
 */
export async function notifyAuctionEnded(sellerId: string, auctionId: string, auctionTitle: string, hasWinner: boolean): Promise<void> {
    await createNotification({
        userId: sellerId,
        type: hasWinner ? 'AUCTION_SOLD' : 'AUCTION_ENDED',
        title: hasWinner ? 'Auction sold!' : 'Auction ended',
        message: hasWinner 
            ? `Your auction "${auctionTitle}" has been sold!`
            : `Your auction "${auctionTitle}" has ended without a sale.`,
        link: `/auction/${auctionId}`
    });
}

