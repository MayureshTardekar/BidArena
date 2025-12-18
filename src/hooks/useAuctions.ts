import { useEffect, useState } from 'react';
import { fetchAuctions } from '@/lib/api';

export function useAuctions(status: string = 'ACTIVE') {
  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAuctions({ status })
      .then(data => {
        // Ensure data is always an array
        const auctionsArray = Array.isArray(data) ? data : (data?.auctions || data?.data || []);
        setAuctions(auctionsArray);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setAuctions([]); // Reset to empty array on error
        setLoading(false);
      });
  }, [status]);

  const refetch = () => {
    setLoading(true);
    fetchAuctions({ status })
      .then(data => {
        const auctionsArray = Array.isArray(data) ? data : (data?.auctions || data?.data || []);
        setAuctions(auctionsArray);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setAuctions([]); // Reset to empty array on error
        setLoading(false);
      });
  };

  return { auctions, loading, error, refetch };
}