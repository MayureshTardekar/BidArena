import { useState, useEffect, useCallback, useRef } from 'react';
import { placeBid } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface AutoBidConfig {
  auctionId: string;
  maxBid: number;
  minIncrement: number;
  currentBid: number;
  enabled: boolean;
}

interface AutoBidState {
  isActive: boolean;
  maxBid: number | null;
  bidsMade: number;
  lastBidAmount: number | null;
}

export function useAutoBid(auctionId: string, minIncrement: number) {
  const { toast } = useToast();
  const [state, setState] = useState<AutoBidState>({
    isActive: false,
    maxBid: null,
    bidsMade: 0,
    lastBidAmount: null,
  });
  
  const configRef = useRef<AutoBidConfig | null>(null);
  const processingRef = useRef(false);

  // Set up auto-bid
  const setAutoBid = useCallback((maxBid: number) => {
    setState({
      isActive: true,
      maxBid,
      bidsMade: 0,
      lastBidAmount: null,
    });
    
    toast({
      title: '🤖 Auto-Bid Activated',
      description: `Will automatically bid up to $${maxBid.toFixed(2)}`,
    });
  }, [toast]);

  // Cancel auto-bid
  const cancelAutoBid = useCallback(() => {
    setState({
      isActive: false,
      maxBid: null,
      bidsMade: 0,
      lastBidAmount: null,
    });
    configRef.current = null;
    
    toast({
      title: 'Auto-Bid Cancelled',
      description: 'Automatic bidding has been disabled',
    });
  }, [toast]);

  // Process auto-bid when outbid
  const processAutoBid = useCallback(async (currentBid: number, currentBidderId?: string, userId?: string) => {
    // Don't process if not active or already processing
    if (!state.isActive || !state.maxBid || processingRef.current) return;
    
    // Don't bid against yourself
    if (currentBidderId && userId && currentBidderId === userId) return;
    
    const nextBid = currentBid + minIncrement;
    
    // Check if next bid is within max limit
    if (nextBid > state.maxBid) {
      toast({
        title: '⚠️ Max Bid Reached',
        description: `Current bid $${currentBid} exceeds your max of $${state.maxBid}. Auto-bid stopped.`,
        variant: 'destructive',
      });
      cancelAutoBid();
      return;
    }
    
    // Place the bid
    processingRef.current = true;
    
    try {
      await placeBid(auctionId, nextBid.toString());
      
      setState(prev => ({
        ...prev,
        bidsMade: prev.bidsMade + 1,
        lastBidAmount: nextBid,
      }));
      
      toast({
        title: '🤖 Auto-Bid Placed!',
        description: `Bid $${nextBid.toFixed(2)} placed automatically (${state.bidsMade + 1} auto-bids made)`,
      });
    } catch (error: any) {
      toast({
        title: 'Auto-Bid Failed',
        description: error.message || 'Failed to place automatic bid',
        variant: 'destructive',
      });
    } finally {
      processingRef.current = false;
    }
  }, [state.isActive, state.maxBid, state.bidsMade, minIncrement, auctionId, toast, cancelAutoBid]);

  return {
    isActive: state.isActive,
    maxBid: state.maxBid,
    bidsMade: state.bidsMade,
    lastBidAmount: state.lastBidAmount,
    setAutoBid,
    cancelAutoBid,
    processAutoBid,
  };
}
