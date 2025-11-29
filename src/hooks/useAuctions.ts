import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export const useAuctions = (params?: { status?: string; limit?: number; offset?: number }) => {
  return useQuery({
    queryKey: ['auctions', params],
    queryFn: () => api.getAuctions(params),
  });
};

export const useAuction = (id: string) => {
  return useQuery({
    queryKey: ['auction', id],
    queryFn: () => api.getAuction(id),
    enabled: !!id,
  });
};

export const useBids = (auctionId: string) => {
  return useQuery({
    queryKey: ['bids', auctionId],
    queryFn: () => api.getBids(auctionId),
    enabled: !!auctionId,
  });
};
