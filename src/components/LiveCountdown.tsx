import { useEffect, useState } from 'react';

/**
 * LiveCountdown Component
 * 
 * Displays a real-time countdown timer for auction end times
 * Updates every second and calls onExpire callback when time runs out
 */
interface CountdownProps {
  endTime: string | Date;
  onExpire?: () => void;
  className?: string;
  showLabels?: boolean;
}

export const LiveCountdown = ({ 
  endTime, 
  onExpire, 
  className = '',
  showLabels = false 
}: CountdownProps) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  /**
   * Calculate time remaining until end time
   * Returns hours, minutes, seconds, and expired status
   */
  function calculateTimeLeft() {
    const end = typeof endTime === 'string' ? new Date(endTime) : endTime;
    const difference = end.getTime() - Date.now();
    
    if (difference <= 0) {
      return { hours: 0, minutes: 0, seconds: 0, expired: true };
    }

    return {
      hours: Math.floor(difference / (1000 * 60 * 60)),
      minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((difference % (1000 * 60)) / 1000),
      expired: false
    };
  }

  useEffect(() => {
    // Update countdown every second
    const timer = setInterval(() => {
      const newTimeLeft = calculateTimeLeft();
      setTimeLeft(newTimeLeft);

      // Call expire callback if time has run out
      if (newTimeLeft.expired && onExpire) {
        onExpire();
        clearInterval(timer);
      }
    }, 1000);

    // Cleanup interval on unmount
    return () => clearInterval(timer);
  }, [endTime, onExpire]);

  // Show expired state
  if (timeLeft.expired) {
    return (
      <span className={`text-destructive font-bold ${className}`}>
        Ended
      </span>
    );
  }

  // Display countdown with optional labels
  if (showLabels) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="text-center">
          <div className="text-2xl font-bold font-mono">{String(timeLeft.hours).padStart(2, '0')}</div>
          <div className="text-xs text-muted-foreground">Hours</div>
        </div>
        <span className="text-xl">:</span>
        <div className="text-center">
          <div className="text-2xl font-bold font-mono">{String(timeLeft.minutes).padStart(2, '0')}</div>
          <div className="text-xs text-muted-foreground">Minutes</div>
        </div>
        <span className="text-xl">:</span>
        <div className="text-center">
          <div className="text-2xl font-bold font-mono">{String(timeLeft.seconds).padStart(2, '0')}</div>
          <div className="text-xs text-muted-foreground">Seconds</div>
        </div>
      </div>
    );
  }

  // Compact format (HH:MM:SS)
  return (
    <span className={`font-mono font-semibold ${className}`}>
      {String(timeLeft.hours).padStart(2, '0')}:
      {String(timeLeft.minutes).padStart(2, '0')}:
      {String(timeLeft.seconds).padStart(2, '0')}
    </span>
  );
};

export default LiveCountdown;

