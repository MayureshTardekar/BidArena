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
  const data = await res.json();
  // Backend returns { user } object
  return data.user || data;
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

/**
 * Update an auction (requires authentication and ownership)
 */
export async function updateAuction(auctionId: string, data: {
  title?: string;
  description?: string;
  imageUrl?: string;
  categoryId?: string;
  auctionType?: string;
  buyNowPrice?: string;
  hasReserve?: boolean;
  reservePrice?: string;
  minIncrement?: string;
}) {
  const res = await fetch(`${API_URL}/auctions/${auctionId}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify(data)
  });
  const result = await res.json();
  if (!res.ok) throw new Error(result.error || 'Failed to update auction');
  return result;
}

/**
 * Delete an auction (requires authentication and ownership)
 */
export async function deleteAuction(auctionId: string) {
  const res = await fetch(`${API_URL}/auctions/${auctionId}`, {
    method: 'DELETE',
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to delete auction');
  }
  return res.json();
}

/**
 * Fetch all categories
 */
export async function fetchCategories() {
  const res = await fetch(`${API_URL}/categories`);
  if (!res.ok) throw new Error('Failed to fetch categories');
  return res.json();
}

/**
 * Fetch user's auctions (requires authentication)
 */
export async function fetchMyAuctions() {
  const res = await fetch(`${API_URL}/users/me/auctions`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch my auctions');
  return res.json();
}

/**
 * Fetch user's bids (requires authentication)
 */
export async function fetchMyBids() {
  const res = await fetch(`${API_URL}/users/me/bids`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch my bids');
  return res.json();
}

/**
 * Fetch user's won auctions (requires authentication)
 */
export async function fetchWonAuctions() {
  const res = await fetch(`${API_URL}/users/me/won`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch won auctions');
  return res.json();
}

/**
 * Get user's watchlist
 */
export async function fetchWatchlist() {
  const res = await fetch(`${API_URL}/users/me/watchlist`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch watchlist');
  return res.json();
}

/**
 * Add auction to watchlist
 */
export async function addToWatchlist(auctionId: string) {
  const res = await fetch(`${API_URL}/users/me/watchlist/${auctionId}`, {
    method: 'POST',
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to add to watchlist');
  }
  return res.json();
}

/**
 * Remove auction from watchlist
 */
export async function removeFromWatchlist(auctionId: string) {
  const res = await fetch(`${API_URL}/users/me/watchlist/${auctionId}`, {
    method: 'DELETE',
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to remove from watchlist');
  }
  return res.json();
}