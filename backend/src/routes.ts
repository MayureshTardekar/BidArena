import { Router } from 'express';
import { addMockAuction, addMockBid, mockAuctions, mockBids } from './mock-data';

const router = Router();

// GET /auctions - List all auctions with optional filtering
router.get('/auctions', async (req, res) => {
    try {
        const { status, type, limit = '50', offset = '0' } = req.query;

        let filtered = [...mockAuctions];

        if (status) filtered = filtered.filter(a => a.status === status);
        if (type) filtered = filtered.filter(a => a.type === type);

        const start = parseInt(offset as string);
        const end = start + parseInt(limit as string);

        res.json(filtered.slice(start, end));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch auctions' });
    }
});

// GET /auctions/:id - Get detailed auction info
router.get('/auctions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const auction = mockAuctions.find(a => a.id === id || a.onChainId === id);

        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        res.json(auction);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch auction' });
    }
});

// POST /auctions - Create new auction
router.post('/auctions', async (req, res) => {
    try {
        const { title, description, imageUrl, startPrice, reservePrice, minIncrement, durationHours } = req.body;

        const newAuction = addMockAuction({
            type: 'ENGLISH',
            title,
            description,
            imageUrl: imageUrl || 'https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=500',
            creator: {
                id: 'demo-user',
                address: '0xDEMO_ADDRESS',
                reputation: 100
            },
            startPrice,
            reservePrice,
            minIncrement,
            currentBid: '0',
            winnerAddress: null,
            status: 'ACTIVE',
            startTime: new Date().toISOString(),
            endTime: new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString()
        });

        res.json(newAuction);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create auction' });
    }
});

// POST /auctions/:id/bids - Place a bid
router.post('/auctions/:id/bids', async (req, res) => {
    try {
        const { id } = req.params;
        const { amount, bidderAddress } = req.body;

        const auction = mockAuctions.find(a => a.id === id);
        if (!auction) {
            return res.status(404).json({ error: 'Auction not found' });
        }

        const currentBidNum = parseFloat(auction.currentBid);
        const newBidNum = parseFloat(amount);

        if (newBidNum <= currentBidNum) {
            return res.status(400).json({ error: 'Bid must be higher than current bid' });
        }

        const bid = addMockBid(id, amount, bidderAddress || '0xDEMO_BIDDER');

        res.json(bid);
    } catch (error) {
        res.status(500).json({ error: 'Failed to place bid' });
    }
});

// GET /auctions/:id/bids - Get full bid history
router.get('/auctions/:id/bids', async (req, res) => {
    try {
        const { id } = req.params;
        const bids = mockBids.filter(b => b.auctionId === id);
        res.json(bids);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch bids' });
    }
});

export default router;
