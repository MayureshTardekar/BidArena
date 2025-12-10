import Header from '@/components/Header';
import AuctionCard from '@/components/AuctionCard';
import { fetchWatchlist } from '@/lib/api';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { Heart } from 'lucide-react';

/**
 * Watchlist Page
 * 
 * Displays all auctions saved in user's watchlist
 * Protected route - requires authentication
 */
const Watchlist = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [auctions, setAuctions] = useState<any[]>([]);

  useEffect(() => {
    loadWatchlist();
  }, []);

  /**
   * Load user's watchlist
   */
  const loadWatchlist = async () => {
    setLoading(true);
    try {
      const data = await fetchWatchlist();
      setAuctions(data.auctions || []);
    } catch (error: any) {
      console.error('Failed to load watchlist:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load watchlist",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <div className="text-center py-20">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
            <p className="text-muted-foreground">Loading watchlist...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      <div className="container mx-auto px-6 pt-32 pb-12">
        <h1 className="text-5xl font-bold mb-8">
          My <span className="text-gradient-primary">Watchlist</span>
        </h1>

        {auctions.length === 0 ? (
          <div className="text-center py-12 bg-card/50 backdrop-blur-sm border border-border rounded-xl">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-xl text-muted-foreground mb-2">Your watchlist is empty</p>
            <p className="text-muted-foreground mb-6">
              Start adding auctions to your watchlist to track them
            </p>
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold px-6 py-3 rounded-lg hover:opacity-90 transition-opacity"
            >
              Browse Auctions
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {auctions.map((auction) => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Watchlist;

