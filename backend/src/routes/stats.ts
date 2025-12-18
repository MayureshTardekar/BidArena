/**
 * Stats Routes
 * 
 * Provides real-time statistics for the dashboard
 */

import { PrismaClient } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();
const prisma = new PrismaClient();

/**
 * GET /api/stats
 * Get platform statistics
 */
router.get('/', asyncHandler(async (req: Request, res: Response) => {
    try {
        // Calculate total value from all active auctions
        const activeAuctions = await prisma.auction.findMany({
            where: { status: 'ACTIVE' },
            select: { currentBid: true, buyNowPrice: true }
        });

        const totalValue = activeAuctions.reduce((sum: number, auction: any) => {
            const bidValue = parseFloat(auction.currentBid) || 0;
            const buyNowValue = auction.buyNowPrice ? parseFloat(auction.buyNowPrice) : 0;
            return sum + Math.max(bidValue, buyNowValue);
        }, 0);

        // Count unique active bidders (users who placed bids in last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const activeBidders = await prisma.bid.groupBy({
            by: ['bidderId'],
            where: {
                timestamp: { gte: thirtyDaysAgo }
            }
        });

        // Calculate win rate (ended auctions with winner / total ended auctions)
        const endedAuctions = await prisma.auction.count({
            where: { status: 'ENDED' }
        });

        const wonAuctions = await prisma.auction.count({
            where: {
                status: 'ENDED',
                winnerId: { not: null }
            }
        });

        const winRate = endedAuctions > 0
            ? Math.round((wonAuctions / endedAuctions) * 100)
            : 0;

        // Format total value
        const formatValue = (value: number): string => {
            if (value >= 1000000) {
                return `$${(value / 1000000).toFixed(1)}M`;
            } else if (value >= 1000) {
                return `$${(value / 1000).toFixed(1)}K`;
            }
            return `$${value.toFixed(0)}`;
        };

        res.json({
            totalValue: formatValue(totalValue),
            activeBidders: activeBidders.length.toLocaleString(),
            winRate: `${winRate}%`,
            liveAuctions: activeAuctions.length
        });
    } catch (error: any) {
        console.error('Stats error:', error);
        // Return fallback values on error
        res.json({
            totalValue: '$0',
            activeBidders: '0',
            winRate: '0%',
            liveAuctions: 0
        });
    }
}));

export default router;
