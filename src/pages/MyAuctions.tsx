import { Activity, TrendingUp, Trophy, Package, ShoppingBag, Heart } from 'lucide-react';
import Header from '@/components/Header';
import AuctionCard from '@/components/AuctionCard';
import StatCard from '@/components/StatCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { fetchMyAuctions, fetchMyBids, fetchWonAuctions } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

/**
 * MyAuctions Page
 * 
 * Complete user dashboard with:
 * - Statistics (Active Auctions, Total Listings, Completed, Won Auctions, Total Bids)
 * - My Listings (auctions created by user)
 * - My Bids (auctions where user has placed bids)
 * - Won Auctions (auctions won by user)
 * - Quick link to Orders
 */
const MyAuctions = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(true);
  const [myListings, setMyListings] = useState<any[]>([]);
  const [myBids, setMyBids] = useState<any[]>([]);
  const [wonAuctions, setWonAuctions] = useState<any[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  /**
   * Load all user-specific auction data
   */
  const loadData = async () => {
    setLoading(true);
    try {
      const [listingsData, bidsData, wonData] = await Promise.all([
        fetchMyAuctions().catch(() => ({ auctions: [] })),
        fetchMyBids().catch(() => ({ auctions: [] })),
        fetchWonAuctions().catch(() => ({ auctions: [] }))
      ]);

      setMyListings(listingsData.auctions || []);
      setMyBids(bidsData.auctions || []);
      setWonAuctions(wonData.auctions || []);
    } catch (error: any) {
      console.error('Failed to load data:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to load your auctions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12 text-center">
          <h1 className="text-3xl font-bold mb-4">Login Required</h1>
          <p className="text-muted-foreground mb-6">Sign in to view your auctions</p>
          <Button onClick={() => navigate('/auth')}>Sign In</Button>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const activeCount = myListings.filter(a => a.status === 'ACTIVE').length;
  const endedCount = myListings.filter(a => a.status === 'ENDED' || a.status === 'SETTLED').length;
  const totalBidsPlaced = myBids.length;
  const wonCount = wonAuctions.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <div className="text-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your dashboard...</p>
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
          My <span className="text-gradient-primary">Dashboard</span>
        </h1>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-12">
          <StatCard 
            title="Active Auctions" 
            value={activeCount} 
            icon={<Activity className="w-5 h-5 text-primary" />} 
          />
          <StatCard 
            title="Total Listings" 
            value={myListings.length} 
            icon={<Package className="w-5 h-5 text-secondary" />} 
          />
          <StatCard 
            title="Completed" 
            value={endedCount} 
            icon={<Trophy className="w-5 h-5 text-accent" />} 
          />
          <StatCard 
            title="Won Auctions" 
            value={wonCount} 
            icon={<Trophy className="w-5 h-5 text-green-500" />} 
          />
          <StatCard 
            title="Total Bids" 
            value={totalBidsPlaced} 
            icon={<TrendingUp className="w-5 h-5 text-blue-500" />} 
          />
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex gap-4">
          <Button 
            onClick={() => navigate('/orders')}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            View Orders
          </Button>
          <Button 
            onClick={() => navigate('/watchlist')}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Heart className="w-4 h-4" />
            Watchlist
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="listings" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="listings">My Listings</TabsTrigger>
            <TabsTrigger value="bids">My Bids</TabsTrigger>
            <TabsTrigger value="won">Won Auctions</TabsTrigger>
          </TabsList>

          {/* My Listings Tab */}
          <TabsContent value="listings">
            {myListings.length === 0 ? (
              <div className="text-center py-12 bg-card/50 backdrop-blur-sm border border-border rounded-xl">
                <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-xl text-muted-foreground mb-4">You haven't created any auctions yet</p>
                <Button onClick={() => navigate('/create-auction')}>Create Your First Auction</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myListings.map((auction) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* My Bids Tab */}
          <TabsContent value="bids">
            {myBids.length === 0 ? (
              <div className="text-center py-12 bg-card/50 backdrop-blur-sm border border-border rounded-xl">
                <TrendingUp className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-xl text-muted-foreground mb-4">You haven't placed any bids yet</p>
                <Button onClick={() => navigate('/')}>Browse Auctions</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myBids.map((auction) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Won Auctions Tab */}
          <TabsContent value="won">
            {wonAuctions.length === 0 ? (
              <div className="text-center py-12 bg-card/50 backdrop-blur-sm border border-border rounded-xl">
                <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-xl text-muted-foreground mb-4">You haven't won any auctions yet</p>
                <Button onClick={() => navigate('/')}>Browse Auctions</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wonAuctions.map((auction) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MyAuctions;
