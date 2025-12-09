const API_URL = 'http://localhost:3001/api';

export async function fetchAuctions(filter?: { status?: string; type?: string }) {
    const params = new URLSearchParams();
    if (filter?.status) params.append('status', filter.status);
    if (filter?.type) params.append('type', filter.type);

    const res = await fetch(`${API_URL}/auctions?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch auctions');
    return res.json();
}

export async function fetchAuctionById(id: string) {
    const res = await fetch(`${API_URL}/auctions/${id}`);
    if (!res.ok) throw new Error('Failed to fetch auction');
    return res.json();
}

export async function fetchUser(address: string) {
    const res = await fetch(`${API_URL}/users/${address}`);
    if (!res.ok) throw new Error('Failed to fetch user');
    return res.json();
}
