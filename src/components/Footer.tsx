import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';

interface FooterProps {
  variant?: 'full' | 'minimal';
}

const Footer = ({ variant = 'full' }: FooterProps) => {
  const socialLinks = [
    {
      name: 'LinkedIn',
      url: 'https://www.linkedin.com/in/mayuop',
      icon: Linkedin,
    },
    {
      name: 'X (Twitter)',
      url: 'https://x.com/MayuuuOP',
      icon: Twitter,
    },
    {
      name: 'Instagram',
      url: 'https://www.instagram.com/mayu_tardekar?igsh=MWhrb2RyZmJzbHNiaQ==',
      icon: Instagram,
    },
    {
      name: 'GitHub',
      url: 'https://github.com/MayureshTardekar',
      icon: Github,
    },
  ];

  // Minimal footer for logged-in pages
  if (variant === 'minimal') {
    return (
      <footer className="bg-card/30 border-t border-border/30 mt-auto">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            {/* Left: Copyright */}
            <p>© {new Date().getFullYear()} BidArena</p>
            
            {/* Center: Policies */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              <a href="#" className="hover:text-primary transition-colors">Terms</a>
              <span className="hidden sm:inline text-border">|</span>
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <span className="hidden sm:inline text-border">|</span>
              <a href="#" className="hover:text-primary transition-colors">Help</a>
            </div>
            
            {/* Right: Social Icons */}
            <div className="flex items-center gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 bg-muted/50 hover:bg-primary/20 rounded-md flex items-center justify-center transition-colors"
                  title={link.name}
                >
                  <link.icon className="w-3.5 h-3.5 text-muted-foreground hover:text-primary" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // Full footer for landing/public pages
  return (
    <footer className="bg-card/50 border-t border-border/50 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          {/* Brand Section */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg sm:text-xl">B</span>
              </div>
              <span className="font-bold text-xl sm:text-2xl">
                Bid<span className="text-gradient-primary">Arena</span>
              </span>
            </div>
            <p className="text-muted-foreground text-xs sm:text-sm max-w-xs">
              Experience the thrill of competitive bidding in real-time. Win premium items at the best prices.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="font-semibold text-base sm:text-lg">Quick Links</h3>
            <ul className="space-y-1.5 sm:space-y-2 text-xs sm:text-sm text-muted-foreground">
              <li>
                <a href="/" className="hover:text-primary transition-colors">Home</a>
              </li>
              <li>
                <a href="/auth" className="hover:text-primary transition-colors">Sign In / Sign Up</a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div className="space-y-3 sm:space-y-4 sm:col-span-2 md:col-span-1">
            <h3 className="font-semibold text-base sm:text-lg">Connect With Me</h3>
            <div className="flex gap-2 sm:gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 sm:w-10 sm:h-10 bg-muted hover:bg-primary/20 border border-border hover:border-primary/50 rounded-lg flex items-center justify-center transition-all duration-300 group"
                  title={link.name}
                >
                  <link.icon className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </a>
              ))}
            </div>
            <p className="text-[10px] sm:text-xs text-muted-foreground">
              Built by Mayuresh Tardekar
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 border-t border-border/50 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
          <p className="text-xs sm:text-sm text-muted-foreground">
            © {new Date().getFullYear()} BidArena. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
