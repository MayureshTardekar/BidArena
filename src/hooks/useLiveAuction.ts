import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchLiveAuction } from '@/lib/api';

interface LiveAuctionData {
  auction: {
    id: string;
    currentBid: string;
    status: string;
    endTime: string;
    updatedAt: string;
  };
  latestBid: {
    id: string;
    amount: string;
    bidder: {
      id: string;
      username: string;
      name: string;
      isAnonymous?: boolean;
    };
    timestamp: string;
  } | null;
  bidCount: number;
  hasUpdate: boolean;
}

interface UseLiveAuctionOptions {
  enabled?: boolean;
  pollInterval?: number;
}

export function useLiveAuction(
  auctionId: string | undefined,
  options: UseLiveAuctionOptions = {}
) {
  const { enabled = true, pollInterval = 5000 } = options;
  
  const [data, setData] = useState<LiveAuctionData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastBidId, setLastBidId] = useState<string | undefined>();
  const [newBidReceived, setNewBidReceived] = useState(false);
  
  const lastUpdateRef = useRef<string | undefined>();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchData = useCallback(async () => {
    if (!auctionId || !enabled) return;
    
    try {
      const result = await fetchLiveAuction(
        auctionId, 
        lastBidId, 
        lastUpdateRef.current
      );
      
      // Check if there's a new bid
      if (result.latestBid && result.latestBid.id !== lastBidId) {
        setNewBidReceived(true);
        setLastBidId(result.latestBid.id);
        
        // Reset notification after 3 seconds
        setTimeout(() => setNewBidReceived(false), 3000);
      }
      
      lastUpdateRef.current = result.auction?.updatedAt;
      setData(result);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch live data'));
    } finally {
      setLoading(false);
    }
  }, [auctionId, enabled, lastBidId]);

  // Initial fetch
  useEffect(() => {
    if (auctionId && enabled) {
      setLoading(true);
      fetchData();
    }
  }, [auctionId, enabled]);

  // Polling
  useEffect(() => {
    if (!enabled || !auctionId) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(fetchData, pollInterval);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [enabled, auctionId, pollInterval, fetchData]);

  // Manual refresh
  const refresh = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    newBidReceived,
    refresh
  };
}
