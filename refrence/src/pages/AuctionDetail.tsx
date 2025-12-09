import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, TrendingUp, User } from 'lucide-react';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useAuction, useBids } from '@/hooks/useAuctions';
import { api } from '@/lib/api';
import { toast } from '@/hooks/use-toast';

const AuctionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: auction, isLoading, refetch } = useAuction(id!);
  const { data: bids, refetch: refetchBids } = useBids(id!);
  const [bidAmount, setBidAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <p className="text-center text-muted-foreground">Loading auction...</p>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 pt-32 pb-12">
          <p className="text-center text-muted-foreground">Auction not found</p>
        </div>
      </div>
    );
  }

  const timeLeft = new Date(auction.endTime).getTime() - Date.now();
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)));

  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount || parseFloat(bidAmount) <= parseFloat(auction.currentBid)) {
      toast({
        title: "Invalid bid",
        description: `Bid must be greater than current bid of $${auction.currentBid}`,
        variant: "destructive"
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await api.placeBid(auction.id, {
        amount: bidAmount,
        bidderAddress: "0xDEMO_USER"
      });
      toast({
        title: "Bid placed successfully!",
        description: `Your bid of $${bidAmount} has been placed.`
      });
      setBidAmount('');
      refetch();
      refetchBids();
    } catch (error) {
      toast({
        title: "Failed to place bid",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      <div className="container mx-auto px-6 pt-32 pb-12">
        <Link to="/" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Auctions
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image */}
          <div className="aspect-square rounded-xl overflow-hidden border border-border">
            <img
              src={auction.imageUrl}
              alt={auction.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-5xl font-bold mb-4">{auction.title}</h1>
              <p className="text-xl text-muted-foreground">{auction.description}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-card/50 backdrop-blur-sm border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground text-sm">Current Bid</span>
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-primary">${auction.currentBid}</div>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-sm border-border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-muted-foreground text-sm">Time Left</span>
                    <Clock className="w-5 h-5 text-secondary" />
                  </div>
                  <div className="text-2xl font-bold">{hoursLeft}h {minutesLeft}m</div>
                </CardContent>
              </Card>
            </div>

            {/* Seller Info */}
            <Card className="bg-card/50 backdrop-blur-sm border-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mr-3">
                      <User className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Seller</p>
                      <p className="font-mono text-sm">{auction.creator.address.slice(0, 10)}...</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Reputation</p>
                    <p className="text-lg font-bold text-primary">{auction.creator.reputation}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Bidding Form */}
            {auction.status === 'ACTIVE' && (
              <Card className="bg-card/50 backdrop-blur-sm border-primary/30 glow-primary">
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-4">Place Your Bid</h3>
                  <form onSubmit={handlePlaceBid} className="space-y-4">
                    <div>
                      <label className="text-sm text-muted-foreground mb-2 block">
                        Bid Amount (min: ${(parseFloat(auction.currentBid) + parseFloat(auction.minIncrement)).toFixed(2)})
                      </label>
                      <Input
                        type="number"
                        step="0.01"
                        min={parseFloat(auction.currentBid) + parseFloat(auction.minIncrement)}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="text-lg"
                        required
                      />
                    </div>
                    <Button
                      type="submit"
                      className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-lg py-6 hover:opacity-90 transition-opacity"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Placing Bid...' : 'Place Bid'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            {auction.status === 'ENDED' && (
              <Card className="bg-card/50 backdrop-blur-sm border-border">
                <CardContent className="p-6 text-center">
                  <p className="text-xl font-bold mb-2">Auction Ended</p>
                  {auction.winnerAddress && (
                    <p className="text-muted-foreground">
                      Winner: <span className="font-mono">{auction.winnerAddress.slice(0, 10)}...</span>
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Bid History */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Bid History</h2>
          {!bids || bids.length === 0 ? (
            <p className="text-muted-foreground">No bids yet. Be the first!</p>
          ) : (
            <div className="space-y-3">
              {bids.map((bid, index) => (
                <div
                  key={bid.id}
                  className="flex justify-between items-center p-4 bg-card/30 border border-border rounded-lg"
                >
                  <div>
                    <span className="font-mono text-sm">
                      {bid.bidderAddress.slice(0, 8)}...
                    </span>
                    {index === 0 && (
                      <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-1 rounded">
                        Highest Bid
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-bold">${bid.amount}</div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(bid.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuctionDetail;
