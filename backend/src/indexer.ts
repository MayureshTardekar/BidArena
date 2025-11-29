import { PrismaClient } from '@prisma/client';
import redisClient from './services/redis';
import { PACKAGE_ID, suiClient } from './services/sui';

const prisma = new PrismaClient();

// Event Types
const EVENT_AUCTION_CREATED = `${PACKAGE_ID}::english_auction::AuctionCreated`;
const EVENT_BID_PLACED = `${PACKAGE_ID}::english_auction::BidPlaced`;
const EVENT_AUCTION_SETTLED = `${PACKAGE_ID}::english_auction::AuctionSettled`;

export const startIndexer = async () => {
    console.log('Starting Indexer...');
    console.log(`Listening for events from Package: ${PACKAGE_ID}`);

    // In a real production indexer, we would track the last checkpoint 
    // and use queryEvents with a cursor.
    // For this hackathon demo, we'll poll for recent events.

    setInterval(async () => {
        try {
            await indexEvents();
        } catch (e) {
            console.error('Indexer Error:', e);
        }
    }, 5000); // Poll every 5 seconds
};

async function indexEvents() {
    // 1. Fetch AuctionCreated Events
    // Note: This is a simplified polling. In prod, store cursor in Redis.
    const events = await suiClient.queryEvents({
        query: { MoveModule: { package: PACKAGE_ID, module: 'english_auction' } },
        limit: 10,
        order: 'descending'
    });

    for (const event of events.data) {
        const type = event.type;
        const data = event.parsedJson as any;

        if (type.includes('AuctionCreated')) {
            await handleAuctionCreated(data);
        } else if (type.includes('BidPlaced')) {
            await handleBidPlaced(data);
        }
    }
}

async function handleAuctionCreated(data: any) {
    const { auction_id, seller } = data;

    // Check if exists
    const exists = await prisma.auction.findUnique({ where: { onChainId: auction_id } });
    if (exists) return;

    // Create User if not exists
    let user = await prisma.user.findUnique({ where: { address: seller } });
    if (!user) {
        user = await prisma.user.create({ data: { address: seller } });
    }

    // Create Auction
    await prisma.auction.create({
        data: {
            onChainId: auction_id,
            type: 'ENGLISH',
            creatorId: user.id,
            startPrice: '0', // We need to fetch the object to get real params
            reservePrice: '0',
            minIncrement: '0',
            startTime: new Date(),
            endTime: new Date(), // Placeholder
            status: 'ACTIVE'
        }
    });

    console.log(`Indexed New Auction: ${auction_id}`);

    // Publish to Redis for Live Feed
    await redisClient.publish('auction-feed', JSON.stringify({ type: 'NEW_AUCTION', id: auction_id }));
}

async function handleBidPlaced(data: any) {
    const { auction_id, bidder, amount, is_proxy } = data;

    const auction = await prisma.auction.findUnique({ where: { onChainId: auction_id } });
    if (!auction) return; // Should not happen if indexed correctly

    // Create User
    let user = await prisma.user.findUnique({ where: { address: bidder } });
    if (!user) {
        user = await prisma.user.create({ data: { address: bidder } });
    }

    // Create Bid
    await prisma.bid.create({
        data: {
            amount: amount.toString(),
            bidderId: user.id,
            auctionId: auction.id,
            isProxy: is_proxy
        }
    });

    // Update Auction Price
    await prisma.auction.update({
        where: { id: auction.id },
        data: { currentBid: amount.toString() }
    });

    console.log(`Indexed Bid: ${amount} on ${auction_id}`);

    // Publish to Redis
    await redisClient.publish('auction-feed', JSON.stringify({ type: 'NEW_BID', auctionId: auction_id, amount }));
}
