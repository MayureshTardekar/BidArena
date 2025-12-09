import { Activity, TrendingUp, Trophy } from 'lucide-react';
import Header from '@/components/Header';
import AuctionCard from '@/components/AuctionCard';
import StatCard from '@/components/StatCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuctions } from '@/hooks/useAuctions';

const DEMO_ADDRESS = "0xDEMO_ADDRESS";

const MyAuctions = () => {
  const { data: allAuctions, isLoading } = useAuctions({ status: 'ACTIVE', limit: 50 });

  // Filter auctions by creator (in future, backend will have dedicated endpoint)
  const myListings = allAuctions?.filter(auction => 
    auction.creator.address === DEMO_ADDRESS
  ) || [];

  // Filter auctions where user has bid (mock for now - in future use dedicated endpoint)
  const myBids = allAuctions?.filter(auction => 
    parseFloat(auction.currentBid) > parseFloat(auction.startPrice)
  ) || [];

  const activeCount = myListings.filter(a => a.status === 'ACTIVE').length;
  const endedCount = myListings.filter(a => a.status === 'ENDED').length;
  const totalBidsPlaced = myBids.length;

  if (isLoading) {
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

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          <StatCard
            title="Active Auctions"
            value={activeCount}
            icon={<Activity className="w-5 h-5 text-primary" />}
          />
          <StatCard
            title="Total Bids Placed"
            value={totalBidsPlaced}
            icon={<TrendingUp className="w-5 h-5 text-secondary" />}
          />
          <StatCard
            title="Completed Auctions"
            value={endedCount}
            icon={<Trophy className="w-5 h-5 text-accent" />}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="listings" className="w-full">
          <TabsList className="mb-8">
            <TabsTrigger value="listings">My Listings</TabsTrigger>
            <TabsTrigger value="bids">My Bids</TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            {myListings.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-muted-foreground mb-4">You haven't created any auctions yet</p>
                <p className="text-muted-foreground">
                  Start by creating your first auction to see it here
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myListings.map((auction) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bids">
            {myBids.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-muted-foreground mb-4">You haven't placed any bids yet</p>
                <p className="text-muted-foreground">
                  Explore active auctions and place your first bid
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myBids.map((auction) => (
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
