import AuctionCard from '@/components/AuctionCard';
import Header from '@/components/Header';
import Hero3DScene from '@/components/Hero3DScene';
import InfoCard from '@/components/InfoCard';
import { Button } from '@/components/ui/button';
import { useAuctions } from '@/hooks/useAuctions';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, TrendingUp, Users, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const { auctions, loading, error } = useAuctions();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-background/95">
      <Header />
      
      {/* Hero Section with 3D Scene */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* 3D Background */}
        <div className="absolute inset-0 z-0">
          <Hero3DScene />
        </div>
        
        {/* Overlay gradient for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/30 to-background/80 z-10" />
        
        {/* Hero Content */}
        <div className="relative z-20 container mx-auto px-6 pt-24 pb-12">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-block px-4 py-2 bg-card/50 backdrop-blur-sm border border-primary/30 rounded-full text-sm text-primary font-medium animate-float">
              🏆 Welcome to the Future of Auctions
            </div>
            
            <h1 className="text-6xl md:text-8xl font-bold leading-tight">
              Win Premium Items in{' '}
              <span className="text-gradient-primary">Real-Time</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              Experience the thrill of competitive bidding in an immersive 3D environment. 
              Join thousands of bidders competing for exclusive items.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold text-lg px-8 py-6 glow-primary hover:opacity-90 transition-opacity"
                onClick={() => navigate(isAuthenticated ? '/create-auction' : '/auth')}
              >
                <Zap className="mr-2 h-5 w-5" />
                {isAuthenticated ? 'Create Auction' : 'Start Bidding Now'}
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="border-secondary text-secondary font-semibold text-lg px-8 py-6 hover:bg-secondary/10"
                onClick={() => document.getElementById('live-auctions')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Explore Auctions
              </Button>
            </div>
          </div>
        </div>
        
        {/* Floating Info Cards */}
        <div className="absolute bottom-12 left-0 right-0 z-20">
          <div className="container mx-auto px-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-6xl mx-auto">
              <InfoCard
                title="Live Auctions"
                value={String(auctions.length || 0)}
                icon={<Activity className="w-6 h-6" />}
                delay={0}
              />
              <InfoCard
                title="Total Value"
                value="$2.4M"
                icon={<TrendingUp className="w-6 h-6" />}
                delay={0.2}
              />
              <InfoCard
                title="Active Bidders"
                value="8,934"
                icon={<Users className="w-6 h-6" />}
                delay={0.4}
              />
              <InfoCard
                title="Win Rate"
                value="94%"
                icon={<Zap className="w-6 h-6" />}
                delay={0.6}
              />
            </div>
          </div>
        </div>
      </section>
      
      {/* Live Auctions Section */}
      <section id="live-auctions" className="py-24 bg-background relative z-10">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">
              Live <span className="text-gradient-primary">Auctions</span>
            </h2>
            <p className="text-muted-foreground">
              Bid on exclusive items happening right now.
            </p>
          </div>

          {loading ? (
             <div className="text-center py-20">Loading auctions...</div>
          ) : error ? (
             <div className="text-center py-20 text-muted-foreground">
               No auctions available. Start the backend server to see live auctions.
             </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {Array.isArray(auctions) && auctions.map((auction: any) => (
                <AuctionCard key={auction.id} auction={auction} />
              ))}
              {(!auctions || auctions.length === 0) && (
                <div className="col-span-3 text-center py-20 text-muted-foreground">
                  No active auctions found. Be the first to create one!
                </div>
              )}
            </div>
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
              onClick={() => navigate(isAuthenticated ? '/create-auction' : '/auth')}
            >
              {isAuthenticated ? 'Create Your First Auction' : 'Create Free Account'}
            </Button>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <span className="text-xl font-bold text-primary-foreground">B</span>
              </div>
              <span className="text-xl font-bold text-gradient-primary">BidArena</span>
            </div>
            <p className="text-muted-foreground text-sm">
              © 2024 BidArena. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;