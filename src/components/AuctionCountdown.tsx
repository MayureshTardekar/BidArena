import { useAuctionTimer } from '@/hooks/useAuctionTimer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, Volume2, VolumeX, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AuctionCountdownProps {
  endTime: string | Date;
  onExpire?: () => void;
  className?: string;
  showLabels?: boolean;
  compact?: boolean;
}

export function AuctionCountdown({
  endTime,
  onExpire,
  className,
  showLabels = false,
  compact = false,
}: AuctionCountdownProps) {
  const {
    days,
    hours,
    minutes,
    seconds,
    expired,
    isInFinalMinute,
    alertsEnabled,
    toggleAlerts,
  } = useAuctionTimer(endTime, {
    onExpire,
    enableSound: true,
  });

  if (expired) {
    return (
      <Badge variant="destructive" className={cn('text-sm font-bold', className)}>
        Auction Ended
      </Badge>
    );
  }

  // Compact format for cards
  if (compact) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Clock className={cn('w-4 h-4', isInFinalMinute ? 'text-destructive animate-pulse' : 'text-primary')} />
        <span className={cn(
          'font-mono font-semibold',
          isInFinalMinute && 'text-destructive animate-pulse'
        )}>
          {days > 0 && `${days}d `}
          {String(hours).padStart(2, '0')}:
          {String(minutes).padStart(2, '0')}:
          {String(seconds).padStart(2, '0')}
        </span>
      </div>
    );
  }

  // Full display with labels
  return (
    <div className={cn('space-y-2', className)}>
      {/* Final minute warning */}
      {isInFinalMinute && (
        <div className="flex items-center justify-between bg-destructive/10 border border-destructive/30 rounded-lg px-3 py-2 animate-pulse">
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm font-semibold">Final Minute!</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleAlerts}
            className="h-7 px-2"
          >
            {alertsEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </Button>
        </div>
      )}

      {/* Timer display */}
      <div className={cn(
        'flex items-center gap-2 p-3 rounded-xl border transition-all',
        isInFinalMinute 
          ? 'bg-destructive/5 border-destructive/30' 
          : 'bg-card/50 border-border'
      )}>
        {showLabels ? (
          <div className="flex items-center gap-3 w-full justify-center">
            {days > 0 && (
              <>
                <TimeUnit value={days} label="Days" urgent={isInFinalMinute} />
                <span className="text-2xl text-muted-foreground">:</span>
              </>
            )}
            <TimeUnit value={hours} label="Hours" urgent={isInFinalMinute} />
            <span className="text-2xl text-muted-foreground">:</span>
            <TimeUnit value={minutes} label="Min" urgent={isInFinalMinute} />
            <span className="text-2xl text-muted-foreground">:</span>
            <TimeUnit value={seconds} label="Sec" urgent={isInFinalMinute} />
          </div>
        ) : (
          <>
            <Clock className={cn(
              'w-5 h-5',
              isInFinalMinute ? 'text-destructive' : 'text-primary'
            )} />
            <span className={cn(
              'font-mono text-xl font-bold',
              isInFinalMinute && 'text-destructive'
            )}>
              {days > 0 && `${days}d `}
              {String(hours).padStart(2, '0')}:
              {String(minutes).padStart(2, '0')}:
              {String(seconds).padStart(2, '0')}
            </span>
            {!isInFinalMinute && (
              <span className="text-muted-foreground text-sm ml-auto">remaining</span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TimeUnit({ value, label, urgent }: { value: number; label: string; urgent: boolean }) {
  return (
    <div className="text-center">
      <div className={cn(
        'text-3xl font-bold font-mono tabular-nums',
        urgent && 'text-destructive animate-pulse'
      )}>
        {String(value).padStart(2, '0')}
      </div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export default AuctionCountdown;
