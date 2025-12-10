/**
 * StatusBadge Component
 * 
 * Displays auction status with color-coded badges
 * Supports: ACTIVE, ENDED, SETTLED, CANCELLED, WON, LOST
 */
interface StatusBadgeProps {
  status: "ACTIVE" | "ENDED" | "SETTLED" | "CANCELLED" | "WON" | "LOST";
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const statusConfig = {
  ACTIVE: {
    label: "Active",
    className: "bg-primary/20 text-primary border-primary/30"
  },
  ENDED: {
    label: "Ended",
    className: "bg-muted text-muted-foreground border-border"
  },
  SETTLED: {
    label: "Settled",
    className: "bg-secondary/20 text-secondary border-secondary/30"
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-destructive/20 text-destructive border-destructive/30"
  },
  WON: {
    label: "Won",
    className: "bg-green-500/20 text-green-500 border-green-500/30"
  },
  LOST: {
    label: "Lost",
    className: "bg-destructive/20 text-destructive border-destructive/30"
  }
};

const sizeClasses = {
  sm: "px-2 py-0.5 text-xs",
  md: "px-3 py-1 text-sm",
  lg: "px-4 py-1.5 text-base"
};

const StatusBadge = ({ status, size = 'md', className = '' }: StatusBadgeProps) => {
  const config = statusConfig[status];
  const sizeClass = sizeClasses[size];

  if (!config) {
    return null; // Unknown status
  }

  return (
    <span 
      className={`inline-flex items-center rounded-full border font-semibold ${config.className} ${sizeClass} ${className}`}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;

