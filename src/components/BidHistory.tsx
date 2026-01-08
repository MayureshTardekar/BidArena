import { useEffect, useState } from 'react';
import { fetchBids } from '@/lib/api';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Trophy, Clock, User, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface Bid {
  id: string;
  amount: string;
  timestamp: string;
  bidder: {
    id: string;
    username?: string;
    name?: string;
    email?: string;
    avatar?: string;
    isAnonymous?: boolean;
  };
}

interface BidHistoryProps {
  auctionId: string;
  currentBid?: string;
  refreshTrigger?: number;
}

const BidHistory = ({ auctionId, currentBid, refreshTrigger }: BidHistoryProps) => {
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBids();
  }, [auctionId, refreshTrigger]);

  const loadBids = async () => {
    try {
      const data = await fetchBids(auctionId);
      setBids(data.bids || []);
    } catch (error) {
      console.error('Failed to load bids:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    // Less than 1 minute
    if (diff < 60000) {
      return 'Just now';
    }
    // Less than 1 hour
    if (diff < 3600000) {
      const mins = Math.floor(diff / 60000);
      return `${mins}m ago`;
    }
    // Less than 24 hours
    if (diff < 86400000) {
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    }
    // Show date
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getInitials = (bidder: Bid['bidder']) => {
    if (bidder.isAnonymous) return '?';
    if (bidder.name) {
      return bidder.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
    if (bidder.username) {
      return bidder.username.slice(0, 2).toUpperCase();
    }
    return 'U';
  };

  // Transform bids for chart (oldest to newest)
  const chartData = [...bids].reverse().map((bid, index) => ({
    time: index + 1,
    amount: parseFloat(bid.amount),
    bidder: bid.bidder?.isAnonymous ? 'Anonymous Bidder' : (bid.bidder?.username || 'Anonymous')
  }));

  if (loading) {
    return (
      <div className="bg-card/50 border border-border rounded-xl p-6">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Bid History
        </h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card/50 border border-border rounded-xl p-6">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <Clock className="w-5 h-5 text-primary" />
        Bid History
        <span className="text-sm font-normal text-muted-foreground ml-auto">
          {bids.length} {bids.length === 1 ? 'bid' : 'bids'}
        </span>
      </h3>

      {bids.length === 0 ? (
        <div className="text-center py-8">
          <User className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
          <p className="text-muted-foreground">No bids yet</p>
          <p className="text-sm text-muted-foreground/70">Be the first to bid!</p>
        </div>
      ) : (
        <>
          {/* Bid Price Chart */}
          {bids.length > 1 && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                <TrendingUp className="w-4 h-4" />
                Price Progression
              </div>
              <div className="h-[150px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorBid" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" hide />
                    <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload?.length) {
                          return (
                            <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg">
                              <p className="font-bold text-primary">${payload[0].value?.toLocaleString()}</p>
                              <p className="text-xs text-muted-foreground">{payload[0].payload.bidder}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="amount" 
                      stroke="hsl(var(--primary))" 
                      fill="url(#colorBid)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Bid List */}
          <ScrollArea className="h-[250px] pr-4">
            <div className="space-y-3">
              {bids.map((bid, index) => {
                const isHighest = index === 0;
                
                return (
                  <div 
                    key={bid.id}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                      isHighest 
                        ? 'bg-primary/10 border border-primary/30' 
                        : 'bg-muted/30 hover:bg-muted/50'
                    }`}
                  >
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className={isHighest ? 'bg-primary text-primary-foreground' : 'bg-muted'}>
                        {getInitials(bid.bidder)}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate">
                          {bid.bidder?.isAnonymous ? 'Anonymous Bidder' : (bid.bidder?.username || bid.bidder?.name || 'Anonymous')}
                        </span>
                        {isHighest && (
                          <Trophy className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(bid.timestamp)}
                      </p>
                    </div>
                    
                    <div className="text-right">
                      <p className={`font-bold ${isHighest ? 'text-primary text-lg' : ''}`}>
                        ${bid.amount}
                      </p>
                      {isHighest && (
                        <span className="text-xs text-primary">Highest</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </>
      )}
    </div>
  );
};

export default BidHistory;