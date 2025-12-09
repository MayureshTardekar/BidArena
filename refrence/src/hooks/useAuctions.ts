import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

export const useAuctions = (params?: { status?: string; limit?: number; offset?: number }) => {
  return useQuery({
    queryKey: ['auctions', params],
    queryFn: () => api.getAuctions(params),
    refetchInterval: 2000, // Poll every 2 seconds
  });
};

export const useAuction = (id: string) => {
  return useQuery({
    queryKey: ['auction', id],
    queryFn: () => api.getAuction(id),
    enabled: !!id,
    refetchInterval: 2000, // Poll every 2 seconds
  });
};

export const useBids = (auctionId: string) => {
  return useQuery({
    queryKey: ['bids', auctionId],
    queryFn: () => api.getBids(auctionId),
    enabled: !!auctionId,
    refetchInterval: 2000, // Poll every 2 seconds
  });
};
