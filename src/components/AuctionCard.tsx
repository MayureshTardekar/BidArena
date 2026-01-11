import { Button } from '@/components/ui/button';
import WatchlistButton from '@/components/WatchlistButton';
import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface AuctionCardProps {
  auction: any;
}

const AuctionCard = ({ auction }: AuctionCardProps) => {
  const navigate = useNavigate();
  const timeLeft = new Date(auction.endTime).getTime() - Date.now();
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)));

  return (
    <div 
      className="bg-card/50 backdrop-blur-sm border border-border rounded-xl overflow-hidden hover:border-primary/50 transition-all duration-300 group cursor-pointer"
      onClick={() => navigate(`/auction/${auction.id}`)}
    >
      {/* Image Placeholder */}
      <div className="h-48 bg-muted/50 flex items-center justify-center relative overflow-hidden">
        <img 
          src={auction.imageUrl || 'https://images.unsplash.com/photo-1579547621113-e4bb2a19bdd6?w=500&auto=format&fit=crop&q=70'} 
          alt={auction.title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10" />
        <div className="absolute top-3 right-3 z-20 bg-background/80 backdrop-blur px-3 py-1 rounded-full text-xs font-medium border border-border flex items-center">
          <Clock className="w-3 h-3 mr-1" />
          {hoursLeft}h {minutesLeft}m
        </div>
        {/* Watchlist button */}
        <div className="absolute top-3 left-3 z-20">
          <WatchlistButton auctionId={auction.id} size="sm" className="bg-background/80 backdrop-blur" />
        </div>
      </div>

      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold mb-1 group-hover:text-primary transition-colors">
              {auction.title || 'Untitled Auction'}
            </h3>
            <p className="text-sm text-muted-foreground">
              Seller: {auction.creator?.username || auction.creator?.email?.slice(0, 6) || 'Unknown'}...
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Current Bid</p>
            <p className="text-xl font-bold text-gradient-primary">
              ${auction.currentBid}
            </p>
          </div>
        </div>

        <Button className="w-full bg-primary/10 hover:bg-primary text-primary hover:text-primary-foreground border border-primary/20 hover:border-primary transition-all">
          View Details
        </Button>
      </div>
    </div>
  );
};

export default AuctionCard;