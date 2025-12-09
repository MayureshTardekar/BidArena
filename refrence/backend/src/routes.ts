import { PrismaClient } from '@prisma/client';
import { Router } from 'express';
import { mockAuctions } from './mock-data';

const router = Router();
const prisma = new PrismaClient();

// Helper: Seed data if empty
const seedIfEmpty = async () => {
    const count = await prisma.auction.count();
    if (count === 0) {
        console.log('🌱 Seeding database with demo data...');

        // Create demo user
        const demoUser = await prisma.user.create({
            data: {
                address: '0xDEMO_ADDRESS',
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
router.get('/auctions', async (req, res) => {
    try {
        const { status, limit = '50', offset = '0' } = req.query;

        const where: any = {};
        if (status) where.status = status as string;

        const auctions = await prisma.auction.findMany({
            where,
            take: parseInt(limit as string),
            skip: parseInt(offset as string),
            include: { creator: true },
            orderBy: { createdAt: 'desc' }
        });

        res.json(auctions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch auctions' });
    }
});

// GET /auctions/:id
router.get('/auctions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const auction = await prisma.auction.findFirst({
            where: { id },
            include: { creator: true }
        });

        if (!auction) return res.status(404).json({ error: 'Auction not found' });
        res.json(auction);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch auction' });
    }
});

// POST /auctions
router.post('/auctions', async (req, res) => {
    try {
        const { title, description, imageUrl, startPrice, reservePrice, minIncrement, durationHours } = req.body;

        // Ensure demo user exists
        let user = await prisma.user.findUnique({ where: { address: '0xDEMO_USER' } });
        if (!user) {
            user = await prisma.user.create({
                data: { address: '0xDEMO_USER', reputation: 50 }
            });
        }

        const newAuction = await prisma.auction.create({
            data: {
                type: 'ENGLISH',
                title,
                description,
                imageUrl: imageUrl || 'https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6',
                startPrice,
                reservePrice,
                minIncrement,
                status: 'ACTIVE',
                startTime: new Date(),
                endTime: new Date(Date.now() + durationHours * 60 * 60 * 1000),
                creatorId: user.id
            } as any
        });

        res.json(newAuction);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to create auction' });
    }
});

// POST /auctions/:id/bids
router.post('/auctions/:id/bids', async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, bidderAddress } = req.body;

        const auction = await prisma.auction.findUnique({ where: { id } });
        if (!auction) return res.status(404).json({ error: 'Auction not found' });

        if (parseFloat(amount) <= parseFloat(auction.currentBid)) {
            return res.status(400).json({ error: 'Bid must be higher than current bid' });
        }

        // Find or create bidder
        let bidder = await prisma.user.findUnique({ where: { address: bidderAddress || '0xDEMO_BIDDER' } });
        if (!bidder) {
            bidder = await prisma.user.create({
                data: { address: bidderAddress || '0xDEMO_BIDDER' }
            });
        }

        // Transaction: Create bid AND update auction price
        const result = await prisma.$transaction(async (tx) => {
            const bid = await tx.bid.create({
                data: {
                    amount,
                    auctionId: id,
                    bidderId: bidder.id
                }
            });

            await tx.auction.update({
                where: { id },
                data: { currentBid: amount }
            });

            return bid;
        });

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to place bid' });
    }
});

// GET /auctions/:id/bids
router.get('/auctions/:id/bids', async (req, res) => {
    try {
        const { id } = req.params;
        const bids = await prisma.bid.findMany({
            where: { auctionId: id },
            include: { bidder: true },
            orderBy: { amount: 'desc' }
        });

        // Map to match expected frontend format
        const formattedBids = bids.map(b => ({
            id: b.id,
            amount: b.amount,
            bidderAddress: b.bidder.address,
            timestamp: b.timestamp
        }));

        res.json(formattedBids);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch bids' });
    }
});

export default router;
