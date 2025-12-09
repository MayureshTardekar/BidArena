// Mock data for demonstration
export const mockAuctions = [
    {
        id: '1',
        type: 'ENGLISH',
        title: 'Rare Digital Art #001',
        description: 'Exclusive digital artwork by renowned artist',
        imageUrl: 'https://images.unsplash.com/photo-1634378969969-8d766e275bb2?w=500',
        creator: {
            id: 'user1',
            email: 'artist@example.com',
            username: 'digital_artist',
            reputation: 95
        },
        startPrice: '100',
        reservePrice: '500',
        minIncrement: '10',
        currentBid: '250',
        winnerId: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '2',
        type: 'ENGLISH',
        title: 'Premium Gaming PC Bundle',
        description: 'High-end gaming setup with RTX 4090',
        imageUrl: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500',
        creator: {
            id: 'user2',
            email: 'gamer@example.com',
            username: 'pro_gamer',
            reputation: 88
        },
        startPrice: '500',
        reservePrice: '2000',
        minIncrement: '50',
        currentBid: '1200',
        winnerId: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '3',
        type: 'ENGLISH',
        title: 'Vintage Rolex Watch',
        description: 'Authentic 1960s Rolex Submariner',
        imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=500',
        creator: {
            id: 'user3',
            email: 'collector@example.com',
            username: 'watch_collector',
            reputation: 100
        },
        startPrice: '1000',
        reservePrice: '5000',
        minIncrement: '100',
        currentBid: '3500',
        winnerId: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '4',
        type: 'ENGLISH',
        title: 'Limited Edition Art Print',
        description: 'Limited edition pixel art collection',
        imageUrl: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=500',
        creator: {
            id: 'user4',
            email: 'artist2@example.com',
            username: 'pixel_artist',
            reputation: 92
        },
        startPrice: '50',
        reservePrice: '300',
        minIncrement: '5',
        currentBid: '180',
        winnerId: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '5',
        type: 'ENGLISH',
        title: 'MacBook Pro M3 Max',
        description: 'Brand new sealed 16-inch MacBook Pro',
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
        creator: {
            id: 'user5',
            email: 'tech@example.com',
            username: 'tech_seller',
            reputation: 97
        },
        startPrice: '800',
        reservePrice: '2500',
        minIncrement: '50',
        currentBid: '1800',
        winnerId: null,
        status: 'ACTIVE',
        startTime: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        bids: []
    },
    {
        id: '6',
        type: 'ENGLISH',
        title: 'Tesla Model 3 Performance',
        description: '2023 Tesla Model 3 with autopilot',
        imageUrl: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=500',
        creator: {
            id: 'user6',
            email: 'dealer@example.com',
            username: 'car_dealer',
            reputation: 85
        },
        startPrice: '20000',
        reservePrice: '45000',
        minIncrement: '500',
        currentBid: '38000',
        winnerId: null,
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
        createdAt: new Date().toISOString(),
        bids: []
    };
    mockAuctions.push(newAuction);
    return newAuction;
}

export function addMockBid(auctionId: string, amount: string, bidderEmail: string) {
    const auction = mockAuctions.find(a => a.id === auctionId);
    if (!auction) return null;

    const newBid = {
        id: String(bidIdCounter++),
        amount,
        bidderEmail,
        auctionId,
        timestamp: new Date().toISOString()
    };

    mockBids.push(newBid);
    auction.currentBid = amount;

    return newBid;
}
