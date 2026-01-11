export const API_URL =
  import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3001/api' : '/api');

// Token management with error handling for restricted contexts
export const getToken = () => {
  try {
    return localStorage.getItem('token');
  } catch (error) {
    console.warn('localStorage access denied:', error);
    return null;
  }
};

export const setToken = (token: string) => {
  try {
    localStorage.setItem('token', token);
  } catch (error) {
    console.warn('localStorage access denied:', error);
  }
};

export const removeToken = () => {
  try {
    localStorage.removeItem('token');
  } catch (error) {
    console.warn('localStorage access denied:', error);
  }
};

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

// Reset Info API
export async function fetchResetInfo() {
  const res = await fetch(`${API_URL}/users/reset-info`);
  if (!res.ok) throw new Error('Failed to fetch reset info');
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
  category?: string;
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
 * Verify email with token
 */
export async function verifyEmail(token: string) {
  const res = await fetch(`${API_URL}/auth/verify-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to verify email');
  }
  return res.json();
}

/**
 * Resend verification email
 */
export async function resendVerificationEmail(email: string) {
  const res = await fetch(`${API_URL}/auth/resend-verification`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to resend verification email');
  }
  return res.json();
}

/**
 * Request password reset
 */
export async function forgotPassword(email: string) {
  const res = await fetch(`${API_URL}/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to request password reset');
  }
  return res.json();
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, newPassword: string) {
  const res = await fetch(`${API_URL}/auth/reset-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to reset password');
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

/**
 * Check if auction is in watchlist
 */
export async function checkWatchlist(auctionId: string) {
  const res = await fetch(`${API_URL}/users/me/watchlist/${auctionId}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    // If 401 or 404, return false (not in watchlist)
    return { isInWatchlist: false };
  }
  return res.json();
}

// ============================================================================
// NOTIFICATIONS API
// ============================================================================

/**
 * Get user's notifications
 */
export async function fetchNotifications(unreadOnly?: boolean) {
  const params = new URLSearchParams();
  if (unreadOnly) params.append('unreadOnly', 'true');

  const res = await fetch(`${API_URL}/notifications?${params.toString()}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch notifications');
  const data = await res.json();
  // Calculate unread count
  const unreadCount = data.notifications?.filter((n: any) => !n.read).length || 0;
  return { ...data, unreadCount };
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(notificationId: string) {
  const res = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
    method: 'PUT',
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to mark notification as read');
  return res.json();
}

/**
 * Mark all notifications as read
 */
export async function markAllNotificationsRead() {
  const res = await fetch(`${API_URL}/notifications/read-all`, {
    method: 'PUT',
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to mark all as read');
  return res.json();
}

/**
 * Delete notification
 */
export async function deleteNotification(notificationId: string) {
  const res = await fetch(`${API_URL}/notifications/${notificationId}`, {
    method: 'DELETE',
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to delete notification');
  return res.json();
}

// ============================================================================
// ORDERS API
// ============================================================================

/**
 * Fetch user's orders (as buyer or seller)
 */
export async function fetchOrders(role?: 'buyer' | 'seller' | 'all', status?: string) {
  const params = new URLSearchParams();
  if (role) params.append('role', role);
  if (status) params.append('status', status);

  const res = await fetch(`${API_URL}/orders?${params.toString()}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch orders');
  return res.json();
}

/**
 * Fetch single order details
 */
export async function fetchOrderById(orderId: string) {
  const res = await fetch(`${API_URL}/orders/${orderId}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch order');
  return res.json();
}

/**
 * Update order status
 */
export async function updateOrderStatus(orderId: string, status: string, trackingNumber?: string) {
  const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ status, trackingNumber })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to update order status');
  }
  return res.json();
}

/**
 * Update shipping address
 */
export async function updateShippingAddress(orderId: string, data: {
  shippingAddress?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingZipCode?: string;
  shippingCountry?: string;
}) {
  const res = await fetch(`${API_URL}/orders/${orderId}/shipping`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to update shipping');
  }
  return res.json();
}

// ============================================================================
// PAYMENTS API
// ============================================================================

/**
 * Create payment intent for an order
 */
export async function createPayment(orderId: string) {
  const res = await fetch(`${API_URL}/payments/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ orderId })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create payment');
  }
  return res.json();
}

/**
 * Verify and process payment
 */
export async function verifyPayment(orderId: string, paymentIntentId: string, cardLast4?: string) {
  const res = await fetch(`${API_URL}/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ orderId, paymentIntentId, cardLast4 })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to process payment');
  }
  return res.json();
}

/**
 * Get payment status for an order
 */
export async function getPaymentStatus(orderId: string) {
  const res = await fetch(`${API_URL}/payments/${orderId}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to get payment status');
  return res.json();
}

/**
 * Get invoice for an order
 */
export async function getInvoice(orderId: string) {
  const res = await fetch(`${API_URL}/payments/${orderId}/invoice`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to get invoice');
  }
  return res.json();
}

// ============================================================================
// REVIEWS API
// ============================================================================

/**
 * Create a review for an order
 */
export async function createReview(orderId: string, rating: number, comment?: string) {
  const res = await fetch(`${API_URL}/reviews`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ orderId, rating, comment })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to create review');
  }
  return res.json();
}

/**
 * Get reviews for a user
 */
export async function fetchUserReviews(userId: string) {
  const res = await fetch(`${API_URL}/reviews/user/${userId}`);
  if (!res.ok) throw new Error('Failed to fetch reviews');
  return res.json();
}

/**
 * Get review for a specific order
 */
export async function fetchOrderReview(orderId: string) {
  const res = await fetch(`${API_URL}/reviews/order/${orderId}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) throw new Error('Failed to fetch review');
  return res.json();
}

/**
 * Get live auction data (for polling/real-time updates)
 */
export async function fetchLiveAuction(auctionId: string, lastBidId?: string, lastUpdate?: string) {
  const params = new URLSearchParams();
  if (lastBidId) params.append('lastBidId', lastBidId);
  if (lastUpdate) params.append('lastUpdate', lastUpdate);

  const res = await fetch(`${API_URL}/auctions/${auctionId}/live?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch live auction data');
  return res.json();
}

/**
 * Upload image file
 */
export async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    headers: { ...authHeaders() },
    body: formData
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to upload image');
  }
  const data = await res.json();
  return data.imageUrl;
}

/**
 * Claim daily funds ($10)
 */
export async function claimDailyFunds() {
  const res = await fetch(`${API_URL}/users/claim`, {
    method: 'POST',
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to claim daily funds');
  }
  return res.json();
}

/**
 * Delete user's account (requires password confirmation)
 */
export async function deleteAccount(password: string) {
  const res = await fetch(`${API_URL}/users/me`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ password })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to delete account');
  }
  return res.json();
}

/**
 * Update user settings (anonymous mode, etc.)
 */
export async function updateUserSettings(settings: { isAnonymous?: boolean }) {
  const res = await fetch(`${API_URL}/users/me/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify(settings)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to update settings');
  }
  return res.json();
}

/**
 * Change user's password
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  const res = await fetch(`${API_URL}/auth/change-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify({ currentPassword, newPassword })
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to change password');
  }
  return res.json();
}

/**
 * Check if username is available
 */
export async function checkUsernameAvailability(username: string): Promise<{ available: boolean; message?: string }> {
  const res = await fetch(`${API_URL}/auth/check-username?username=${encodeURIComponent(username)}`, {
    headers: { ...authHeaders() }
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to check username');
  }
  return res.json();
}

/**
 * Update user profile (avatar, name, username, etc.)
 */
export async function updateProfile(data: { avatar?: string; name?: string; username?: string }) {
  const res = await fetch(`${API_URL}/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders()
    },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || 'Failed to update profile');
  }
  return res.json();
}