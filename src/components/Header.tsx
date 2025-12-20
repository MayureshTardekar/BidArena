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
import { User, LogOut, Plus, Package, ShoppingBag, Heart, Wallet, Gift } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { claimDailyFunds } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

const Header = () => {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [claiming, setClaiming] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await claimDailyFunds();
      toast({ title: '₹20,000 claimed!', description: 'Your daily funds have been added.' });
      // Reload to update balance
      window.location.reload();
    } catch (error: any) {
      toast({ 
        title: 'Claim failed', 
        description: error.message || 'Already claimed today',
        variant: 'destructive' 
      });
    } finally {
      setClaiming(false);
    }
  };

  // Show authenticated UI when user is logged in
  const showAuthenticated = !loading && isAuthenticated && !!user;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
        <div 
          className="flex items-center space-x-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center glow-primary">
            <span className="text-2xl font-bold text-primary-foreground">B</span>
          </div>
          <span className="text-2xl font-bold text-gradient-primary">BidArena</span>
        </div>
        
        {!showAuthenticated && (
          <div className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-foreground/80 hover:text-primary transition-colors">Features</a>
            <a href="#how-it-works" className="text-foreground/80 hover:text-primary transition-colors">How It Works</a>
            <button 
              onClick={() => navigate('/')}
              className="text-foreground/80 hover:text-primary transition-colors"
            >
              Browse Auctions
            </button>
          </div>
        )}
        
        <div className="flex items-center space-x-4">
          {showAuthenticated ? (
            <>
              {/* Balance Display */}
              <div className="hidden md:flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-lg border border-border">
                <Wallet className="w-4 h-4 text-primary" />
                <span className="font-semibold text-sm">₹{user?.balance?.toLocaleString() || '0'}</span>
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
                    <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                      <User className="h-4 w-4" />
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
            <>
              <Button 
                variant="ghost" 
                className="text-foreground hover:text-primary"
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
              <Button 
                className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold hover:opacity-90 transition-opacity glow-primary"
                onClick={() => navigate('/auth')}
              >
                Login
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;