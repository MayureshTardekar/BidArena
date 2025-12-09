import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { fetchAuctionById } from '@/lib/api';
import { ArrowLeft, Clock, Gavel, TrendingUp, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const AuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [auction, setAuction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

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

  const handlePlaceBid = async () => {
    if (!bidAmount || !id) return;
    
    setSubmitting(true);
    try {
      const response = await fetch(`http://localhost:3001/api/auctions/${id}/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: bidAmount, bidderAddress: '0xDEMO_USER' })
      });

      if (response.ok) {
        // Refresh auction data
        const updated = await fetchAuctionById(id);
        setAuction(updated);
        setBidAmount('');
      }
    } catch (error) {
      console.error('Bid failed:', error);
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
          <div className="text-center text-red-500">Auction not found</div>
        </div>
      </div>
    );
  }

  const timeLeft = new Date(auction.endTime).getTime() - Date.now();
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-6 py-24">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="mb-8"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Auctions
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image */}
          <div className="relative">
            <img 
              src={auction.imageUrl} 
              alt={auction.title}
              className="w-full h-[500px] object-cover rounded-xl border border-border"
            />
            <div className="absolute top-4 right-4 bg-background/90 backdrop-blur px-4 py-2 rounded-full border border-border flex items-center">
              <Clock className="w-4 h-4 mr-2 text-primary" />
              <span className="font-semibold">{hoursLeft}h {minutesLeft}m left</span>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{auction.title}</h1>
              <p className="text-muted-foreground">{auction.description}</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
                <div className="flex items-center text-muted-foreground mb-1">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Current Bid
                </div>
                <div className="text-3xl font-bold text-primary">${auction.currentBid}</div>
              </div>
              <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-4">
                <div className="flex items-center text-muted-foreground mb-1">
                  <User className="w-4 h-4 mr-2" />
                  Seller
                </div>
                <div className="text-sm font-mono">{auction.creator.address.slice(0, 8)}...</div>
                <div className="text-xs text-muted-foreground">Rep: {auction.creator.reputation}</div>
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

            {/* Place Bid */}
            <div className="bg-card/50 backdrop-blur-sm border border-primary/30 rounded-xl p-6 space-y-4">
              <h3 className="text-xl font-bold flex items-center">
                <Gavel className="mr-2 h-5 w-5 text-primary" />
                Place Your Bid
              </h3>
              <div className="flex gap-4">
                <Input 
                  type="number"
                  placeholder={`Min: $${parseFloat(auction.currentBid) + parseFloat(auction.minIncrement)}`}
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
                Your bid must be at least ${parseFloat(auction.currentBid) + parseFloat(auction.minIncrement)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetail;
