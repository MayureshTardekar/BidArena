import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { ArrowRight, CheckCircle, Shield, Trophy, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LoginPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  action?: string;
}

const LoginPromptDialog = ({ open, onOpenChange, action = 'bid' }: LoginPromptDialogProps) => {
  const navigate = useNavigate();

  const benefits = [
    { icon: Zap, text: 'Real-time bidding on exclusive items' },
    { icon: Trophy, text: 'Win premium items at great prices' },
    { icon: Shield, text: 'Secure transactions & buyer protection' },
    { icon: CheckCircle, text: 'Track your bids and watchlist' },
  ];

  const handleSignUp = () => {
    onOpenChange(false);
    navigate('/auth?mode=signup');
  };

  const handleLogin = () => {
    onOpenChange(false);
    navigate('/auth?mode=login');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-card border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            Join <span className="text-gradient-primary">BidArena</span> to {action}
          </DialogTitle>
          <DialogDescription className="text-center text-muted-foreground">
            Create an account to start bidding and winning!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Benefits */}
          <div className="space-y-3">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50"
              >
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <benefit.icon className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm font-medium">{benefit.text}</span>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3 pt-4">
            <Button 
              onClick={handleSignUp}
              className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold py-6"
            >
              Create Account
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button 
              onClick={handleLogin}
              variant="outline"
              className="w-full border-border py-6"
            >
              Already have an account? Sign In
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground pt-2">
            Join 8,000+ bidders already winning on BidArena
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginPromptDialog;
