import { cn } from '@/lib/utils';
import { Radio, Clock } from 'lucide-react';

interface StatusFilterProps {
  value: 'ACTIVE' | 'ENDED';
  onChange: (value: 'ACTIVE' | 'ENDED') => void;
}

const StatusFilter = ({ value, onChange }: StatusFilterProps) => {
  return (
    <div className="flex items-center bg-card/50 border border-border rounded-lg p-1">
      <button
        onClick={() => onChange('ACTIVE')}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
          value === 'ACTIVE'
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
      >
        <Radio className="w-4 h-4" />
        <span>Live</span>
      </button>
      <button
        onClick={() => onChange('ENDED')}
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all duration-200",
          value === 'ENDED'
            ? "bg-muted text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
        )}
      >
        <Clock className="w-4 h-4" />
        <span>Expired</span>
      </button>
    </div>
  );
};

export default StatusFilter;
