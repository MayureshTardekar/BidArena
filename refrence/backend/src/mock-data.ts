// Mock data for demonstration (until blockchain is deployed)
export const mockAuctions = [
    {
        id: '1',
        onChainId: '0xabc123',
        type: 'ENGLISH',
        title: 'Rare Digital Art NFT #001',
        description: 'Exclusive digital artwork by renowned artist',
        imageUrl: 'https://images.unsplash.com/photo-1634378969969-8d766e275bb2?w=500',
        creator: {
            id: 'user1',
            address: '0x1234567890abcdef',
            reputation: 95
        },
        startPrice: '100',
        reservePrice: '500',
        minIncrement: '10',
        currentBid: '250',
        winnerAddress: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '2',
        onChainId: '0xdef456',
        type: 'ENGLISH',
        title: 'Premium Gaming PC Bundle',
        description: 'High-end gaming setup with RTX 4090',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500',
        creator: {
            id: 'user2',
            address: '0xfedcba0987654321',
            reputation: 88
        },
        startPrice: '500',
        reservePrice: '2000',
        minIncrement: '50',
        currentBid: '1200',
        winnerAddress: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '3',
        onChainId: '0x789ghi',
        type: 'ENGLISH',
        title: 'Vintage Rolex Watch',
        description: 'Authentic 1960s Rolex Submariner',
        imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500',
        creator: {
            id: 'user3',
            address: '0x1111222233334444',
            reputation: 100
        },
        startPrice: '1000',
        reservePrice: '5000',
        minIncrement: '100',
        currentBid: '3500',
        winnerAddress: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '4',
        onChainId: '0xjkl012',
        type: 'ENGLISH',
        title: 'Crypto Punk Clone NFT',
        description: 'Limited edition pixel art collection',
        imageUrl: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500',
        creator: {
            id: 'user4',
            address: '0x5555666677778888',
            reputation: 92
        },
        startPrice: '50',
        reservePrice: '300',
        minIncrement: '5',
        currentBid: '180',
        winnerAddress: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '5',
        onChainId: '0xmno345',
        type: 'ENGLISH',
        title: 'MacBook Pro M3 Max',
        description: 'Brand new sealed 16-inch MacBook Pro',
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
        creator: {
            id: 'user5',
            address: '0x9999aaaabbbbcccc',
            reputation: 97
        },
        startPrice: '800',
        reservePrice: '2500',
        minIncrement: '50',
        currentBid: '1800',
        winnerAddress: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '6',
        onChainId: '0xpqr678',
        type: 'ENGLISH',
        title: 'Tesla Model 3 Performance',
        description: '2023 Tesla Model 3 with autopilot',
        imageUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=500',
        creator: {
            id: 'user6',
            address: '0xddddeeeeffffgggg',
            reputation: 85
        },
        startPrice: '20000',
        reservePrice: '45000',
        minIncrement: '500',
        currentBid: '38000',
        winnerAddress: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 1 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        bids: []
    }
];

export const mockBids: any[] = [];

let auctionIdCounter = 7;
let bidIdCounter = 1;

export function addMockAuction(auction: any) {
    const newAuction = {
        ...auction,
        id: String(auctionIdCounter++),
        onChainId: `0x${Math.random().toString(16).substr(2, 6)}`,
        createdAt: new Date().toISOString(),
        bids: []
    };
    mockAuctions.push(newAuction);
    return newAuction;
}

export function addMockBid(auctionId: string, amount: string, bidderAddress: string) {
    const auction = mockAuctions.find(a => a.id === auctionId);
    if (!auction) return null;

    const newBid = {
        id: String(bidIdCounter++),
        amount,
        bidderAddress,
        auctionId,
        isProxy: false,
        timestamp: new Date().toISOString()
    };

    mockBids.push(newBid);
    auction.currentBid = amount;

    return newBid;
}
