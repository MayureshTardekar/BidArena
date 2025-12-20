import { useQuery } from '@tanstack/react-query';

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
            const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
            const response = await fetch(`${apiUrl}/stats`);
            if (!response.ok) {
                throw new Error('Failed to fetch stats');
            }
            return response.json();
        },
        staleTime: 60000, // Cache for 1 minute
        refetchInterval: 60000, // Refetch every minute
    });
};
