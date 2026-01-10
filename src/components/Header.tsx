import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Plus, Package, ShoppingBag, Heart, Wallet, Gift, Clock } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { claimDailyFunds, fetchResetInfo } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const Header = () => {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [claiming, setClaiming] = useState(false);
  const [resetInfo, setResetInfo] = useState<{ daysUntilReset: number; resetAmount: number } | null>(null);

  // Fetch reset info on mount
  useEffect(() => {
    fetchResetInfo()
      .then(setResetInfo)
      .catch(() => {}); // Silently fail if backend not available
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await claimDailyFunds();
      toast({ title: '$10 claimed!', description: 'Your daily funds have been added to your wallet.' });
      // Reload to update balance
      window.location.reload();
    } catch (error: any) {
      toast({ 
        title: '🎁 Already Claimed Today!', 
        description: "You've grabbed your daily $10. Come back tomorrow for more!",
      });
    } finally {
      setClaiming(false);
    }
  };

  // Show authenticated UI when user is logged in
  const showAuthenticated = !loading && isAuthenticated && !!user;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <nav className="container mx-auto px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
        <div 
          className="flex items-center space-x-1.5 sm:space-x-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-7 h-7 sm:w-10 sm:h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center glow-primary">
            <span className="text-lg sm:text-2xl font-bold text-primary-foreground">B</span>
          </div>
          <span className="text-lg sm:text-2xl font-bold text-gradient-primary">BidArena</span>
        </div>
        
        {!showAuthenticated && (
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-foreground/80 hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="text-foreground/80 hover:text-primary transition-colors">How It Works</a>
          </div>
        )}
        
        <div className="flex items-center space-x-4">
          {showAuthenticated ? (
            <>
              {/* Balance Display */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="hidden md:flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-lg border border-border cursor-help">
                      <Wallet className="w-4 h-4 text-primary" />
                      <span className="font-semibold text-sm">${user?.balance?.toLocaleString() || '0'}</span>
                      {resetInfo && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {resetInfo.daysUntilReset}d
                        </span>
                      )}
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-6 px-2 text-xs text-primary hover:bg-primary/10"
                        onClick={handleClaim}
                        disabled={claiming}
                      >
                        <Gift className="w-3 h-3 mr-1" />
                        {claiming ? '...' : 'Claim'}
                      </Button>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Balance resets to ${resetInfo?.resetAmount || 100} in {resetInfo?.daysUntilReset || '?'} days</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

              <Button 
                onClick={() => navigate('/create-auction')}
                className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold hover:opacity-90 transition-opacity glow-primary"
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Auction
              </Button>
              
              <NotificationBell />
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                        <img 
                          src={user.avatar} 
                          alt={user.username} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <User className="h-4 w-4" />
                      )}
                    </div>
                    <span className="hidden md:inline text-foreground">
                      {user?.username}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    My Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/my-auctions')}>
                    <Package className="mr-2 h-4 w-4" />
                    My Auctions
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/orders')}>
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Orders
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/watchlist')}>
                    <Heart className="mr-2 h-4 w-4" />
                    Watchlist
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <Button 
              size="sm"
              className="text-sm sm:text-base bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold hover:opacity-90 transition-opacity glow-primary"
              onClick={() => navigate('/auth')}
            >
              Sign In / Register
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;