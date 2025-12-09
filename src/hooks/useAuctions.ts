import { useEffect, useState } from 'react';
import { fetchAuctions } from '@/lib/api';

export function useAuctions(status: string = 'ACTIVE') {
  const [auctions, setAuctions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAuctions({ status })
      .then(data => {
        setAuctions(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [status]);

  const refetch = () => {
    setLoading(true);
    fetchAuctions({ status })
      .then(data => {
        setAuctions(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  return { auctions, loading, error, refetch };
}