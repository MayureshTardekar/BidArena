import { Clock, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Auction } from '@/lib/api';

interface AuctionCardProps {
  auction: Auction;
}

const AuctionCard = ({ auction }: AuctionCardProps) => {
  const timeLeft = new Date(auction.endTime).getTime() - Date.now();
  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60)));

  return (
    <Link to={`/auction/${auction.id}`}>
      <Card className="bg-card/50 backdrop-blur-sm border-border hover:border-primary/50 transition-all duration-300 overflow-hidden group">
        <div className="aspect-square overflow-hidden">
          <img
            src={auction.imageUrl}
            alt={auction.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </div>
        <CardContent className="p-6">
          <h3 className="text-xl font-bold mb-2 group-hover:text-gradient-primary transition-all">
            {auction.title}
          </h3>
          <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
            {auction.description}
          </p>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-muted-foreground">Current Bid</span>
            <div className="flex items-center">
              <TrendingUp className="w-4 h-4 text-primary mr-1" />
              <span className="text-lg font-bold text-primary">${auction.currentBid}</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              <span>{hoursLeft}h {minutesLeft}m left</span>
            </div>
            <span className={`px-2 py-1 rounded-full ${
              auction.status === 'ACTIVE' 
                ? 'bg-primary/20 text-primary' 
                : 'bg-muted text-muted-foreground'
            }`}>
              {auction.status}
            </span>
          </div>
        </CardContent>
        <CardFooter className="p-6 pt-0">
          <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity">
            Place Bid
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default AuctionCard;
