import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { addToWatchlist, removeFromWatchlist, checkWatchlist } from '@/lib/api';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

/**
 * WatchlistButton Component
 * 
 * Button to add/remove auction from watchlist
 * Shows filled heart when in watchlist, outline when not
 */
interface WatchlistButtonProps {
  auctionId: string;
  className?: string;
  size?: 'sm' | 'default' | 'lg' | 'icon';
}

const WatchlistButton = ({ auctionId, className = '', size = 'default' }: WatchlistButtonProps) => {
  const { isAuthenticated } = useAuth();
  const [isInWatchlist, setIsInWatchlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Check if auction is in watchlist on mount
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const checkStatus = async () => {
      try {
        const data = await checkWatchlist(auctionId);
        setIsInWatchlist(data.isInWatchlist || false);
      } catch (error) {
        // User not authenticated or error
        setIsInWatchlist(false);
      } finally {
        setLoading(false);
      }
    };

    checkStatus();
  }, [auctionId, isAuthenticated]);

  /**
   * Toggle watchlist status
   */
  const handleToggle = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click
    
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please login to add items to watchlist",
        variant: "destructive"
      });
      return;
    }

    setUpdating(true);
    try {
      if (isInWatchlist) {
        await removeFromWatchlist(auctionId);
        setIsInWatchlist(false);
        toast({
          title: "Removed from Watchlist",
          description: "Auction removed from your watchlist",
        });
      } else {
        await addToWatchlist(auctionId);
        setIsInWatchlist(true);
        toast({
          title: "Added to Watchlist",
          description: "Auction added to your watchlist",
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update watchlist';
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setUpdating(false);
    }
  };

  if (!isAuthenticated || loading) {
    return null; // Don't show if not authenticated or loading
  }

  return (
    <Button
      variant="ghost"
      size={size}
      onClick={handleToggle}
      disabled={updating}
      className={`${className} ${isInWatchlist ? 'text-red-500 hover:text-red-600' : ''}`}
    >
      <Heart 
        className={`w-4 h-4 ${isInWatchlist ? 'fill-current' : ''}`}
      />
    </Button>
  );
};

export default WatchlistButton;

