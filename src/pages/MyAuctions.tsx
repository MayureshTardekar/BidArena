import { Activity, TrendingUp, Trophy } from 'lucide-react';
import Header from '@/components/Header';
import AuctionCard from '@/components/AuctionCard';
import StatCard from '@/components/StatCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuctions } from '@/hooks/useAuctions';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const MyAuctions = () => {
  const { auctions, loading } = useAuctions('ACTIVE');
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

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

  const myListings = auctions?.filter(auction => 
    auction.creator?.id === user?.id
  ) || [];

  const activeCount = myListings.filter(a => a.status === 'ACTIVE').length;
  const endedCount = myListings.filter(a => a.status === 'ENDED').length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <p className="text-center text-muted-foreground">Loading your auctions...</p>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <StatCard title="Active Auctions" value={activeCount} icon={<Activity className="w-5 h-5 text-primary" />} />
          <StatCard title="Total Listings" value={myListings.length} icon={<TrendingUp className="w-5 h-5 text-secondary" />} />
          <StatCard title="Completed" value={endedCount} icon={<Trophy className="w-5 h-5 text-accent" />} />
        </div>

        <Tabs defaultValue="listings" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="listings">My Listings</TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            {myListings.length === 0 ? (
              <div className="text-center py-12">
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
        </Tabs>
      </div>
    </div>
  );
};

export default MyAuctions;