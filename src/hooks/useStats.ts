import { useQuery } from '@tanstack/react-query';
import { API_URL } from '@/lib/api';

interface Stats {
  totalValue: string;
  activeBidders: string;
  winRate: string;
  liveAuctions: number;
}

export const useStats = () => {
  return useQuery<Stats>({
    queryKey: ['stats'],
    queryFn: async () => {
      const response = await fetch(`${API_URL}/stats`);
      if (!response.ok) {
        throw new Error('Failed to fetch stats');
      }
      return response.json();
    },
    staleTime: 60_000,
    // Performance: avoid retry storms / background polling (especially when backend is down)
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchInterval: false,
  });
};
