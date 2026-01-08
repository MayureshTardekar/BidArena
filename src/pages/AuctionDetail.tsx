import Header from '@/components/Header';
import LoginPromptDialog from '@/components/LoginPromptDialog';
import WatchlistButton from '@/components/WatchlistButton';
import BidHistory from '@/components/BidHistory';
import AuctionCountdown from '@/components/AuctionCountdown';
import { AutoBidDialog } from '@/components/AutoBidDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { fetchAuctionById, placeBid } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useLiveAuction } from '@/hooks/useLiveAuction';
import { useAutoBid } from '@/hooks/useAutoBid';
import { ArrowLeft, Gavel, TrendingUp, User, Zap, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const AuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [auction, setAuction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [bidRefreshTrigger, setBidRefreshTrigger] = useState(0);

  const minIncrement = auction ? parseFloat(auction.minIncrement) : 1;
  
  // Auto-bid hook
  const autoBid = useAutoBid(id || '', minIncrement);

  // Real-time polling for live updates
  const { data: liveData, newBidReceived, refresh } = useLiveAuction(id, {
    enabled: auction?.status === 'ACTIVE',
    pollInterval: 5000
  });

  useEffect(() => {
    if (id) {
      fetchAuctionById(id)
        .then(data => {
          setAuction(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [id]);

  // Update auction with live data
  useEffect(() => {
    if (liveData?.auction && auction) {
      setAuction((prev: any) => ({
        ...prev,
        currentBid: liveData.auction.currentBid,
        status: liveData.auction.status,
        endTime: liveData.auction.endTime
      }));
    }
  }, [liveData]);

  // Refresh bid history and process auto-bid when new bid received
  useEffect(() => {
    if (newBidReceived) {
      setBidRefreshTrigger(prev => prev + 1);
      if (liveData?.latestBid) {
        toast({
          title: '🔥 New Bid!',
          description: `${liveData.latestBid.bidder?.isAnonymous ? 'Anonymous Bidder' : (liveData.latestBid.bidder?.username || 'Someone')} bid $${liveData.latestBid.amount}`,
        });
        
        // Process auto-bid if active and not our own bid
        if (autoBid.isActive && liveData.latestBid.bidder?.id !== user?.id) {
          autoBid.processAutoBid(
            parseFloat(liveData.latestBid.amount),
            liveData.latestBid.bidder?.id,
            user?.id
          );
        }
      }
    }
  }, [newBidReceived, liveData?.latestBid, autoBid.isActive, user?.id]);

  const handlePlaceBid = async () => {
    if (!bidAmount || !id) return;
    
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }
    
    setSubmitting(true);
    try {
      await placeBid(id, bidAmount);
      toast({
        title: 'Bid Placed!',
        description: `Your bid of $${bidAmount} has been placed successfully`,
      });
      // Refresh auction data and bid history
      refresh();
      setBidRefreshTrigger(prev => prev + 1);
      const updated = await fetchAuctionById(id);
      setAuction(updated);
      setBidAmount('');
    } catch (error: any) {
      toast({
        title: 'Bid Failed',
        description: error.message || 'Failed to place bid',
        variant: 'destructive',
      });
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 py-24">
          <div className="text-center">Loading auction...</div>
        </div>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-6 py-24">
          <div className="text-center text-destructive">Auction not found</div>
        </div>
      </div>
    );
  }

  const minBid = parseFloat(auction.currentBid) + parseFloat(auction.minIncrement);
  const isOwnAuction = user?.id === auction.creator?.id;
  const auctionEnded = auction.status !== 'ACTIVE';

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-6 py-24">
        <div className="flex items-center justify-between mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Auctions
          </Button>
          
          {/* Live indicator */}
          {auction.status === 'ACTIVE' && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/30 animate-pulse">
                <Zap className="w-3 h-3 mr-1" />
                LIVE
              </Badge>
              <Button variant="ghost" size="sm" onClick={refresh}>
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column - Image and Bid History */}
          <div className="space-y-6">
            {/* Image */}
            <div className="relative">
              <img 
                src={auction.imageUrl || 'https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=500'} 
                alt={auction.title}
                className="w-full h-[400px] object-cover rounded-xl border border-border"
              />
              <div className="absolute top-4 right-4">
                <AuctionCountdown endTime={auction.endTime} compact />
              </div>
              
              {/* Watchlist button */}
              <div className="absolute top-4 left-4">
                <WatchlistButton auctionId={auction.id} size="default" className="bg-background/90 backdrop-blur" />
              </div>

              {/* New bid indicator */}
              {newBidReceived && (
                <div className="absolute bottom-4 left-4 right-4 bg-primary/90 backdrop-blur text-primary-foreground px-4 py-3 rounded-lg animate-bounce">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5" />
                    <span className="font-semibold">New bid received!</span>
                  </div>
                </div>
              )}
            </div>

            {/* Bid History */}
            <BidHistory 
              auctionId={auction.id} 
              currentBid={auction.currentBid}
              refreshTrigger={bidRefreshTrigger}
            />
          </div>

          {/* Right Column - Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{auction.title}</h1>
              <p className="text-muted-foreground">{auction.description}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className={`bg-card/50 backdrop-blur-sm border rounded-xl p-4 transition-all ${newBidReceived ? 'border-primary shadow-lg shadow-primary/20' : 'border-border'}`}>
                <div className="flex items-center text-muted-foreground mb-1">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Current Bid
                </div>
                <div className="text-3xl font-bold text-primary">${auction.currentBid}</div>
                {liveData?.bidCount !== undefined && (
                  <p className="text-xs text-muted-foreground mt-1">{liveData.bidCount} bids</p>
                )}
              </div>
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
                <div className="flex items-center text-muted-foreground mb-1">
                  <User className="w-4 h-4 mr-2" />
                  Seller
                </div>
                <div className="text-sm font-mono">
                  {auction.creator?.username || auction.creator?.email?.slice(0, 8) || 'Unknown'}
                </div>
              </div>
            </div>

            {/* Bid Info */}
            <div className="bg-card/30 border border-border rounded-xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Start Price:</span>
                <span className="font-semibold">${auction.startPrice}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Reserve Price:</span>
                <span className="font-semibold">${auction.reservePrice}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Min Increment:</span>
                <span className="font-semibold">${auction.minIncrement}</span>
              </div>
            </div>

            {/* Countdown Timer */}
            <AuctionCountdown 
              endTime={auction.endTime} 
              showLabels 
              onExpire={() => {
                toast({
                  title: 'Auction Ended',
                  description: 'This auction has ended',
                });
                refresh();
              }}
            />

            {/* Place Bid */}
            {auctionEnded ? (
              <div className="bg-muted/50 border border-border rounded-xl p-6 text-center">
                <h3 className="text-xl font-bold mb-2">Auction Ended</h3>
                <p className="text-muted-foreground">This auction has concluded.</p>
              </div>
            ) : isOwnAuction ? (
              <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-6 text-center">
                <h3 className="text-xl font-bold mb-2 text-secondary">Your Auction</h3>
                <p className="text-muted-foreground">You cannot bid on your own auction.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => navigate(`/edit-auction/${auction.id}`)}
                >
                  Edit Auction
                </Button>
              </div>
            ) : (
              <div className="bg-card/50 backdrop-blur-sm border border-primary/30 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold flex items-center">
                    <Gavel className="mr-2 h-5 w-5 text-primary" />
                    Place Your Bid
                  </h3>
                  {isAuthenticated && (
                    <AutoBidDialog
                      currentBid={parseFloat(auction.currentBid)}
                      minIncrement={minIncrement}
                      isActive={autoBid.isActive}
                      maxBid={autoBid.maxBid}
                      bidsMade={autoBid.bidsMade}
                      onSetAutoBid={autoBid.setAutoBid}
                      onCancelAutoBid={autoBid.cancelAutoBid}
                    />
                  )}
                </div>
                <div className="flex gap-4">
                  <Input 
                    type="number"
                    placeholder={`Min: $${minBid.toFixed(2)}`}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="text-lg"
                  />
                  <Button 
                    onClick={handlePlaceBid}
                    disabled={submitting || !bidAmount}
                    className="bg-primary hover:bg-primary/90 px-8"
                  >
                    {submitting ? 'Bidding...' : 'Bid Now'}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your bid must be at least ${minBid.toFixed(2)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Login Prompt Dialog */}
      <LoginPromptDialog 
        open={showLoginPrompt} 
        onOpenChange={setShowLoginPrompt}
        action="place a bid"
      />
    </div>
  );
};

export default AuctionDetail;