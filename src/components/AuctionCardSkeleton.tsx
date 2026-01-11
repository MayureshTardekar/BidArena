import React from "react";

const AuctionCardSkeleton = () => {
  return (
    <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl overflow-hidden">
      <div className="h-48 bg-muted/50 animate-pulse" />
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 bg-muted/50 rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-muted/40 rounded animate-pulse" />
          </div>
          <div className="w-24 space-y-2">
            <div className="h-3 w-16 bg-muted/40 rounded ml-auto animate-pulse" />
            <div className="h-6 w-20 bg-muted/50 rounded ml-auto animate-pulse" />
          </div>
        </div>
        <div className="h-10 w-full bg-muted/40 rounded animate-pulse" />
      </div>
    </div>
  );
};

export default AuctionCardSkeleton;
