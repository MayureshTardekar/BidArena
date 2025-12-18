import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';

const Footer = () => {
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

  return (
    <footer className="bg-card/50 border-t border-border/50 mt-auto">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xl">B</span>
              </div>
              <span className="font-bold text-2xl">
                Bid<span className="text-gradient-primary">Arena</span>
              </span>
            </div>
            <p className="text-muted-foreground text-sm max-w-xs">
              Experience the thrill of competitive bidding in real-time. Win premium items at the best prices.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Quick Links</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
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
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Connect With Me</h3>
            <div className="flex gap-3">
              {socialLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-muted hover:bg-primary/20 border border-border hover:border-primary/50 rounded-lg flex items-center justify-center transition-all duration-300 group"
                  title={link.name}
                >
                  <link.icon className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </a>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Built with ❤️ by Mayuresh Tardekar
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-8 border-t border-border/50 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} BidArena. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span>Made for MCA Practical</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
