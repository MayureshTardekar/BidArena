const API_URL = 'http://localhost:3001/api';

export interface Auction {
  id: string;
  onChainId: string;
  type: "ENGLISH";
  title: string;
  description: string;
  imageUrl: string;
  creator: {
    id: string;
    address: string;
    reputation: number;
  };
  startPrice: string;
  reservePrice: string;
  minIncrement: string;
  currentBid: string;
  winnerAddress: string | null;
  status: "ACTIVE" | "ENDED";
  startTime: string;
  endTime: string;
  createdAt: string;
}

export interface Bid {
  id: string;
  amount: string;
  bidderAddress: string;
  auctionId: string;
  isProxy: boolean;
  timestamp: string;
}

export const api = {
  async getAuctions(params?: { status?: string; limit?: number; offset?: number }) {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.offset) queryParams.append('offset', params.offset.toString());
    
    const response = await fetch(`${API_URL}/auctions?${queryParams}`);
    if (!response.ok) throw new Error('Failed to fetch auctions');
    return response.json() as Promise<Auction[]>;
  },

  async getAuction(id: string) {
    const response = await fetch(`${API_URL}/auctions/${id}`);
    if (!response.ok) throw new Error('Failed to fetch auction');
    return response.json() as Promise<Auction>;
  },

  async getBids(auctionId: string) {
    const response = await fetch(`${API_URL}/auctions/${auctionId}/bids`);
    if (!response.ok) throw new Error('Failed to fetch bids');
    return response.json() as Promise<Bid[]>;
  },

  async createAuction(data: {
    title: string;
    description: string;
    imageUrl: string;
    startPrice: string;
    reservePrice: string;
    minIncrement: string;
    durationHours: number;
  }) {
    const response = await fetch(`${API_URL}/auctions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to create auction');
    return response.json() as Promise<Auction>;
  },

  async placeBid(auctionId: string, data: { amount: string; bidderAddress: string }) {
    const response = await fetch(`${API_URL}/auctions/${auctionId}/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to place bid');
    return response.json() as Promise<Bid>;
  }
};
