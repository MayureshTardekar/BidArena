import AuctionCard from '@/components/AuctionCard';
import AuctionCardSkeleton from '@/components/AuctionCardSkeleton';
import CategoryFilter, { categories } from '@/components/CategoryFilter';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import InfoCard from '@/components/InfoCard';
import SearchBar from '@/components/SearchBar';
import StatusFilter from '@/components/StatusFilter';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useAuctions } from '@/hooks/useAuctions';
import { useStats } from '@/hooks/useStats';
import { Activity, Gift, Search, SlidersHorizontal, TrendingUp, Users, Zap } from 'lucide-react';
import { lazy, Suspense, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Lazy load Hero3DScene for performance
const Hero3DScene = lazy(() => import('@/components/Hero3DScene'));

// 3D Scene loading placeholder
const Hero3DPlaceholder = () => (
  <div className="w-full h-full bg-gradient-to-br from-background via-card to-background relative overflow-hidden">
    <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-secondary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
  </div>
);

// Demo auction data for when backend is unavailable
const DEMO_AUCTIONS = [
  {
    id: 'demo-1',
    title: 'Vintage Rolex Submariner 1965',
    description: 'Rare vintage timepiece in excellent condition',
    currentBid: 12500,
    startingPrice: 8000,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    category: 'watches',
    endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    bidCount: 24,
    status: 'ACTIVE'
  },
  {
    id: 'demo-2',
    title: 'MacBook Pro M3 Max 16"',
    description: 'Latest Apple laptop, sealed in box',
    currentBid: 2800,
    startingPrice: 2000,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    category: 'electronics',
    endTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
    bidCount: 15,
    status: 'ACTIVE'
  },
  {
    id: 'demo-3',
    title: 'Abstract Oil Painting - Ocean Dreams',
    description: 'Original artwork by contemporary artist',
    currentBid: 4500,
    startingPrice: 2500,
    imageUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400',
    category: 'art',
    endTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
    bidCount: 31,
    status: 'ACTIVE'
  },
  {
    id: 'demo-4',
    title: 'Signed Michael Jordan Jersey',
    description: 'Authenticated Bulls #23 jersey with COA',
    currentBid: 8900,
    startingPrice: 5000,
    imageUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400',
    category: 'sports',
    endTime: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    bidCount: 42,
    status: 'ACTIVE'
  },
  {
    id: 'demo-5',
    title: 'First Edition Harry Potter Book',
    description: 'Rare 1997 UK first edition, mint condition',
    currentBid: 15000,
    startingPrice: 10000,
    imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    category: 'collectibles',
    endTime: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString(),
    bidCount: 18,
    status: 'ACTIVE'
  },
  {
    id: 'demo-6',
    title: 'Herman Miller Eames Lounge Chair',
    description: 'Classic mid-century modern furniture',
    currentBid: 3200,
    startingPrice: 2000,
    imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400',
    category: 'furniture',
    endTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    bidCount: 9,
    status: 'ACTIVE'
  }
];

const Index = () => {
  const [statusFilter, setStatusFilter] = useState<'ACTIVE' | 'ENDED'>('ACTIVE');
  const { auctions, loading, error } = useAuctions(statusFilter);
  const { data: stats } = useStats();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Use demo data when backend is unavailable
  const isUsingDemoData = error || (!loading && auctions.length === 0);
  const displayAuctions = isUsingDemoData ? DEMO_AUCTIONS : auctions;

  // Filter auctions based on search, category, and time-based validation
  const filteredAuctions = useMemo(() => {
    if (!Array.isArray(displayAuctions)) return [];
    
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    return displayAuctions.filter((auction: any) => {
      const endTime = new Date(auction.endTime);
      
      // For ACTIVE/Live tab: must have endTime in future AND status ACTIVE
      if (statusFilter === 'ACTIVE') {
        if (endTime <= now) return false; // Skip expired ones
      }
      
      // For ENDED tab: only show auctions ended within last 30 days
      if (statusFilter === 'ENDED') {
        if (endTime >= now) return false; // Skip still active ones
        if (endTime < thirtyDaysAgo) return false; // Skip older than 30 days
      }
      
      // Search filter
      const matchesSearch = searchQuery === '' || 
        auction.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        auction.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      // Category filter
      const matchesCategory = selectedCategory === 'all' || 
        auction.category?.toLowerCase() === selectedCategory.toLowerCase();
      
      return matchesSearch && matchesCategory;
    });
  }, [displayAuctions, searchQuery, selectedCategory, statusFilter]);

  const activeFiltersCount = (searchQuery ? 1 : 0) + (selectedCategory !== 'all' ? 1 : 0);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  // For authenticated users, show a clean auction dashboard
  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
        <Header />
        
        {/* Dashboard Header */}
        <section className="pt-24 pb-8 bg-gradient-to-b from-card/30 to-background">
          <div className="container mx-auto px-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">
                Browse <span className="text-gradient-primary">Auctions</span>
              </h1>
              <p className="text-muted-foreground">
                Discover and bid on exclusive items from our community
              </p>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section className="py-6 border-y border-border/50 bg-card/20">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{filteredAuctions.length}</p>
                  <p className="text-xs text-muted-foreground">Live Auctions</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.totalValue || '$0'}</p>
                  <p className="text-xs text-muted-foreground">Total Value</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.activeBidders || '0'}</p>
                  <p className="text-xs text-muted-foreground">Active Bidders</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.winRate || '0%'}</p>
                  <p className="text-xs text-muted-foreground">Win Rate</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Auctions Section */}
        <section className="py-8">
          <div className="container mx-auto px-6">
            {/* Search and Filters - Single Row Layout */}
            <div className="max-w-6xl mx-auto mb-8">
              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
                {/* Search Bar - Takes remaining space */}
                <div className="flex-1">
                  <SearchBar 
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search by title or description..."
                  />
                </div>
                
                {/* Status Toggle (Live/Expired) */}
                <StatusFilter 
                  value={statusFilter}
                  onChange={setStatusFilter}
                />
                
                {/* Category Dropdown */}
                <CategoryFilter 
                  selected={selectedCategory}
                  onChange={setSelectedCategory}
                />
              </div>

              {/* Active filters indicator */}
              {activeFiltersCount > 0 && (
                <div className="flex items-center justify-between bg-card/30 border border-border rounded-lg px-4 py-2">
                  <span className="text-sm text-muted-foreground">
                    <SlidersHorizontal className="w-4 h-4 inline mr-2" />
                    {filteredAuctions.length} result{filteredAuctions.length !== 1 ? 's' : ''} found
                    {searchQuery && <span className="ml-2">for "{searchQuery}"</span>}
                    {selectedCategory !== 'all' && (
                      <span className="ml-2">
                        in {categories.find(c => c.id === selectedCategory)?.name}
                      </span>
                    )}
                  </span>
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear all
                  </Button>
                </div>
              )}
            </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <AuctionCardSkeleton key={i} />
              ))}
            </div>
          ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {Array.isArray(filteredAuctions) && filteredAuctions.map((auction: any) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
                {filteredAuctions.length === 0 && (
                  <div className="col-span-full text-center py-20">
                    <Search className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                    <h3 className="text-xl font-semibold mb-2">No auctions found</h3>
                    <p className="text-muted-foreground mb-4">
                      {searchQuery || selectedCategory !== 'all' 
                        ? "Try adjusting your search or filters"
                        : "Be the first to create one!"}
                    </p>
                    {(searchQuery || selectedCategory !== 'all') ? (
                      <Button variant="outline" onClick={clearFilters}>
                        Clear Filters
                      </Button>
                    ) : (
                      <Button onClick={() => navigate('/create-auction')}>
                        Create Your First Auction
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
          </div>
        </section>

        <Footer />
      </div>
    );
  }

  // For non-authenticated users, show the full landing page
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      
      {/* Hero Section with 3D Scene */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
        {/* 3D Background - lazy loaded and hidden on mobile for performance */}
        <div className="absolute inset-0 z-0 hidden md:block">
          <Suspense fallback={<Hero3DPlaceholder />}>
            <Hero3DScene />
          </Suspense>
        </div>
        
        {/* Overlay gradient for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/30 to-background/80 z-10" />
        
        {/* Hero Content */}
        <div className="relative z-20 container mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-8 sm:pb-12">
          <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-8">
            <div className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 bg-card/50 backdrop-blur-sm border border-primary/30 rounded-full text-xs sm:text-sm text-primary font-medium animate-float">
              🏆 Welcome to the Future of Auctions
            </div>
            
            <h1 className="text-2xl sm:text-4xl md:text-6xl lg:text-8xl font-bold leading-tight">
              Win Premium Items in{' '}
              <span className="text-gradient-primary">Real-Time</span>
            </h1>
            
            <p className="text-sm sm:text-base md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto px-2">
              Experience the thrill of competitive bidding in an immersive environment. 
              Join thousands of bidders competing for exclusive items.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-4">
              <Button 
                size="lg" 
                className="w-full sm:w-auto bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 glow-primary hover:opacity-90 transition-opacity"
                onClick={() => navigate('/auth')}
              >
                <Zap className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                Start Bidding Now
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="w-full sm:w-auto border-secondary text-secondary font-semibold text-base sm:text-lg px-6 sm:px-8 py-5 sm:py-6 hover:bg-secondary/10"
                onClick={() => document.getElementById('live-auctions')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore Auctions
              </Button>
            </div>
          </div>
        </div>
        
        {/* Info Cards - Flow in document on mobile, absolute on desktop */}
        <div className="relative z-30 mt-4 md:absolute md:bottom-12 md:left-0 md:right-0 md:mt-0">
          <div className="container mx-auto px-3 sm:px-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 md:gap-4 max-w-6xl mx-auto bg-background/80 backdrop-blur-sm rounded-xl sm:rounded-2xl p-2 sm:p-3 md:p-4">
              <InfoCard
                title="Live Auctions"
                value={String(filteredAuctions.length || 0)}
                icon={<Activity className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />}
                delay={0}
              />
              <InfoCard
                title="Total Value"
                value={stats?.totalValue || '$0'}
                icon={<TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />}
                delay={0.2}
              />
              <InfoCard
                title="Active Bidders"
                value={stats?.activeBidders || '0'}
                icon={<Users className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />}
                delay={0.4}
              />
              <InfoCard
                title="Win Rate"
                value={stats?.winRate || '0%'}
                icon={<Zap className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />}
                delay={0.6}
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Live Auctions Section - Only 3 auctions, no filters */}
      <section id="live-auctions" className="py-24 bg-background relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">
              Live <span className="text-gradient-primary">Auctions</span>
            </h2>
            <p className="text-muted-foreground">
              Bid on exclusive items happening right now.
            </p>
          </div>


          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {Array.from({ length: 3 }).map((_, i) => (
                <AuctionCardSkeleton key={i} />
              ))}
            </div>
          ) : (


              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {Array.isArray(filteredAuctions) && filteredAuctions.slice(0, 3).map((auction: any) => (
                  <AuctionCard key={auction.id} auction={auction} />
                ))}
              </div>
              
              {/* View All CTA */}
              <div className="text-center mt-10">
                <Button 
                  size="lg"
                  variant="outline"
                  className="border-primary text-primary hover:bg-primary/10"
                  onClick={() => navigate('/auth')}
                >
                  View All Auctions
                </Button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-card/20">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">
              How It <span className="text-gradient-primary">Works</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start bidding in 3 simple steps
            </p>
          </div>

          {/* Demo Notice */}
          <div className="max-w-2xl mx-auto mb-12 bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/30 rounded-xl p-6 text-center">
            <div className="flex items-center justify-center mb-2">
              <Gift className="w-5 h-5 mr-2 text-primary" />
              <span className="font-bold text-primary">Demo Platform</span>
            </div>
            <p className="text-muted-foreground">
              <strong className="text-foreground">Note:</strong> This is a demo platform! 
              Simply <strong className="text-foreground">create an account and log in</strong> to claim 
              <strong className="text-primary"> $10 daily</strong> for free. 
              Use it to place bids, create auctions, and explore all features!
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="relative text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold text-primary-foreground">
                1
              </div>
              <h3 className="text-2xl font-bold mb-3">Create Account</h3>
              <p className="text-muted-foreground">
                Sign up for free in seconds. Just provide your email and create a password to get started.
              </p>
              {/* Connector line */}
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
            </div>
            
            {/* Step 2 */}
            <div className="relative text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold text-primary-foreground">
                2
              </div>
              <h3 className="text-2xl font-bold mb-3">Browse & Bid</h3>
              <p className="text-muted-foreground">
                Explore live auctions, find items you love, and place your bids. Outbid the competition!
              </p>
              {/* Connector line */}
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
            </div>
            
            {/* Step 3 */}
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-6 text-3xl font-bold text-primary-foreground">
                3
              </div>
              <h3 className="text-2xl font-bold mb-3">Win & Receive</h3>
              <p className="text-muted-foreground">
                When the auction ends, the highest bidder wins! Complete payment and receive your item.
              </p>
            </div>
          </div>

          {/* Additional Tips */}
          <div className="mt-16 max-w-4xl mx-auto">
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8">
              <h4 className="text-xl font-bold mb-4 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-primary" />
                Pro Tips for Winning
              </h4>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong className="text-foreground">Watch the clock:</strong> Auctions can heat up in the final minutes. Stay alert!</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong className="text-foreground">Set your max bid:</strong> Decide your maximum price beforehand to avoid overbidding.</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong className="text-foreground">Use Buy Now:</strong> Some auctions offer instant purchase - grab items before others bid!</span>
                </li>
                <li className="flex items-start">
                  <span className="text-primary mr-2">•</span>
                  <span><strong className="text-foreground">Add to Watchlist:</strong> Track auctions you're interested in and get notified of updates.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 bg-gradient-to-b from-background/80 to-card/30">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-bold mb-4">
              Why Choose <span className="text-gradient-primary">BidArena</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Experience the most advanced real-time auction platform with cutting-edge features
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8 hover:border-primary/50 transition-all duration-300 group">
              <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mb-4 glow-primary">
                <Zap className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3 group-hover:text-gradient-primary transition-all">Real-Time Bidding</h3>
              <p className="text-muted-foreground">
                Lightning-fast bid processing with instant updates. Never miss a beat in the auction action.
              </p>
            </div>
            
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8 hover:border-secondary/50 transition-all duration-300 group">
              <div className="w-14 h-14 bg-gradient-to-br from-secondary to-accent rounded-lg flex items-center justify-center mb-4 glow-secondary">
                <Activity className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3 group-hover:text-gradient-secondary transition-all">Live Analytics</h3>
              <p className="text-muted-foreground">
                Track trends, monitor competition, and make data-driven decisions with real-time insights.
              </p>
            </div>
            
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8 hover:border-primary/50 transition-all duration-300 group">
              <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center mb-4 glow-primary">
                <Users className="w-7 h-7 text-primary-foreground" />
              </div>
              <h3 className="text-2xl font-bold mb-3 group-hover:text-gradient-primary transition-all">Verified Community</h3>
              <p className="text-muted-foreground">
                Join a trusted network of verified bidders and sellers. Safe, secure, and transparent.
              </p>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-primary/10 via-secondary/10 to-accent/10">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-5xl md:text-6xl font-bold">
              Ready to Win Your Next{' '}
              <span className="text-gradient-primary">Premium Item</span>?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join BidArena today and experience the future of online auctions. 
              Start bidding in seconds.
            </p>
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-xl px-12 py-7 glow-primary hover:opacity-90 transition-opacity"
              onClick={() => navigate('/auth')}
            >
              Create Account
            </Button>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default Index;
