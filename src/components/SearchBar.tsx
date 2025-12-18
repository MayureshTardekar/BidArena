import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchBar = ({ value, onChange, placeholder = "Search auctions..." }: SearchBarProps) => {
  const [focused, setFocused] = useState(false);

  return (
    <div className={`relative transition-all duration-300 ${focused ? 'scale-[1.02]' : ''}`}>
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        className={`
          pl-12 pr-10 py-6 text-lg bg-card/50 backdrop-blur-sm border-border
          rounded-xl transition-all duration-300
          ${focused ? 'border-primary shadow-lg shadow-primary/10' : 'hover:border-primary/50'}
        `}
      />
      {value && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 hover:bg-muted"
          onClick={() => onChange('')}
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
};

export default SearchBar;
