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
        
        <div className="flex items-center gap-1.5 sm:gap-3">
          {showAuthenticated ? (
            <>
              {/* Balance Display - Hidden on mobile */}
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div className="hidden lg:flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-lg border border-border cursor-help">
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

              {/* Create Auction Button - Compact on mobile */}
              <Button 
                size="sm"
                onClick={() => navigate('/create-auction')}
                className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold hover:opacity-90 transition-opacity glow-primary text-xs sm:text-sm px-2 sm:px-4"
              >
                <Plus className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Create Auction</span>
              </Button>
              
              {/* Notification Bell */}
              <NotificationBell />
              
              {/* Profile Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center gap-1 px-1.5 sm:px-3">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                      {user?.avatar ? (
                        <img 
                          src={user.avatar} 
                          alt={user.username} 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <User className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      )}
                    </div>
                    <span className="hidden md:inline text-foreground text-sm">
                      {user?.username}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {/* Mobile-only: Show balance in dropdown */}
                  <div className="lg:hidden px-2 py-2 border-b border-border mb-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-primary" />
                        <span className="font-semibold">${user?.balance?.toLocaleString() || '0'}</span>
                      </div>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-6 px-2 text-xs text-primary"
                        onClick={handleClaim}
                        disabled={claiming}
                      >
                        <Gift className="w-3 h-3 mr-1" />
                        Claim
                      </Button>
                    </div>
                  </div>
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