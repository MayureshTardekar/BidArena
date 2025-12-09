const API_URL = 'http://localhost:3001/api';

// Token management
export const getToken = () => localStorage.getItem('token');
export const setToken = (token: string) => localStorage.setItem('token', token);
export const removeToken = () => localStorage.removeItem('token');

// Auth headers
const authHeaders = () => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Auth API
export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function register(email: string, username: string, password: string) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data;
}

export async function getCurrentUser() {
  const res = await fetch(`${API_URL}/auth/me`, {
    headers: { ...authHeaders() },
  });
  if (!res.ok) throw new Error('Not authenticated');
  return res.json();
}

// Auctions API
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

export async function createAuction(data: {
  title: string;
  description?: string;
  startPrice: string;
  reservePrice?: string;
  minIncrement: string;
  durationHours: number;
  imageUrl?: string;
}) {
  const res = await fetch(`${API_URL}/auctions`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify(data),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || 'Failed to create auction');
  return result;
}

export async function placeBid(auctionId: string, amount: string) {
  const res = await fetch(`${API_URL}/auctions/${auctionId}/bids`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify({ amount }),
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || 'Failed to place bid');
  return result;
}

export async function fetchBids(auctionId: string) {
  const res = await fetch(`${API_URL}/auctions/${auctionId}/bids`);
  if (!res.ok) throw new Error('Failed to fetch bids');
  return res.json();
}

export async function fetchUser(id: string) {
  const res = await fetch(`${API_URL}/users/${id}`);
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}