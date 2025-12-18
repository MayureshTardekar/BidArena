import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Bot, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface AutoBidDialogProps {
  currentBid: number;
  minIncrement: number;
  isActive: boolean;
  maxBid: number | null;
  bidsMade: number;
  onSetAutoBid: (maxBid: number) => void;
  onCancelAutoBid: () => void;
}

export function AutoBidDialog({
  currentBid,
  minIncrement,
  isActive,
  maxBid,
  bidsMade,
  onSetAutoBid,
  onCancelAutoBid,
}: AutoBidDialogProps) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');

  const minAutoBid = currentBid + minIncrement * 2; // At least 2 increments above current

  const handleSubmit = () => {
    const value = parseFloat(inputValue);
    
    if (isNaN(value) || value <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    
    if (value < minAutoBid) {
      setError(`Minimum auto-bid is $${minAutoBid.toFixed(2)}`);
      return;
    }
    
    setError('');
    onSetAutoBid(value);
    setOpen(false);
    setInputValue('');
  };

  const handleCancel = () => {
    onCancelAutoBid();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={isActive ? 'default' : 'outline'} 
          className={isActive ? 'bg-green-600 hover:bg-green-700' : ''}
        >
          <Bot className="w-4 h-4 mr-2" />
          {isActive ? 'Auto-Bid Active' : 'Set Auto-Bid'}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" />
            Auto-Bid Settings
          </DialogTitle>
          <DialogDescription>
            Set a maximum amount and we'll automatically bid for you when you're outbid.
          </DialogDescription>
        </DialogHeader>

        {isActive ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="font-medium text-green-500">Auto-Bid Active</span>
              </div>
              <Badge variant="secondary">${maxBid?.toFixed(2)}</Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-muted-foreground">Max Bid</div>
                <div className="text-lg font-bold">${maxBid?.toFixed(2)}</div>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <div className="text-muted-foreground">Auto-Bids Made</div>
                <div className="text-lg font-bold">{bidsMade}</div>
              </div>
            </div>
            
            <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
              <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5" />
              <p className="text-sm text-yellow-500">
                Auto-bid will stop when the current bid exceeds your maximum.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="maxBid">Maximum Bid Amount ($)</Label>
              <Input
                id="maxBid"
                type="number"
                placeholder={`Min: $${minAutoBid.toFixed(2)}`}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setError('');
                }}
                step={minIncrement}
                min={minAutoBid}
              />
              {error && (
                <p className="text-sm text-destructive flex items-center gap-1">
                  <XCircle className="w-3 h-3" />
                  {error}
                </p>
              )}
            </div>
            
            <div className="p-3 bg-muted rounded-lg space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Bid:</span>
                <span className="font-medium">${currentBid.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Min Increment:</span>
                <span className="font-medium">${minIncrement.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Suggested Min Auto-Bid:</span>
                <span className="font-medium">${minAutoBid.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="flex items-start gap-2 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
              <Bot className="w-4 h-4 text-blue-500 mt-0.5" />
              <p className="text-sm text-muted-foreground">
                We'll place bids automatically when someone outbids you, up to your maximum amount.
              </p>
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-2">
          {isActive ? (
            <Button variant="destructive" onClick={handleCancel} className="flex-1">
              <XCircle className="w-4 h-4 mr-2" />
              Cancel Auto-Bid
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit}>
                <Bot className="w-4 h-4 mr-2" />
                Activate Auto-Bid
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
