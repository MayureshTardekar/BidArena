import { Button } from '@/components/ui/button';
import { Package, ShoppingBag, Search, Gavel, Heart, Bell, FileText } from 'lucide-react';

interface EmptyStateProps {
  type?: 'no-orders' | 'no-auctions' | 'no-bids' | 'no-results' | 'no-watchlist' | 'no-notifications' | 'default';
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const iconMap = {
  'no-orders': Package,
  'no-auctions': Gavel,
  'no-bids': ShoppingBag,
  'no-results': Search,
  'no-watchlist': Heart,
  'no-notifications': Bell,
  'default': FileText,
};

const EmptyState = ({
  type = 'default',
  title = 'Nothing here yet',
  description = 'There\'s nothing to display at the moment.',
  actionLabel,
  onAction
}: EmptyStateProps) => {
  const Icon = iconMap[type] || iconMap.default;

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="bg-primary hover:bg-primary/90">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
