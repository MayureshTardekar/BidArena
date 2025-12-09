/**
 * Auction Status Update Job
 * 
 * This job is responsible for:
 * - Periodically checking for auctions that have ended
 * - Updating their status from ACTIVE to ENDED
 * - Determining winners
 * - Creating orders for successful auctions
 * 
 * This runs as a background process to ensure auctions are automatically
 * processed when their end time is reached.
 */

import { processAllEndedAuctions, startAuctionScheduler, stopAuctionScheduler } from '../services/auctionScheduler';

// Store scheduler interval reference
let schedulerInterval: NodeJS.Timeout | null = null;

/**
 * Initialize the auction status update job
 * @param intervalMinutes - How often to check for ended auctions (default: 1 minute)
 */
export function initializeAuctionStatusJob(intervalMinutes: number = 1): void {
    console.log('📋 Initializing auction status update job...');
    
    // Start the scheduler
    schedulerInterval = startAuctionScheduler(intervalMinutes);
    
    console.log('✅ Auction status update job initialized');
}

/**
 * Stop the auction status update job
 */
export function stopAuctionStatusJob(): void {
    if (schedulerInterval) {
        stopAuctionScheduler(schedulerInterval);
        schedulerInterval = null;
        console.log('✅ Auction status update job stopped');
    }
}

/**
 * Manually trigger auction status update (useful for testing)
 */
export async function manualAuctionStatusUpdate(): Promise<void> {
    console.log('🔄 Manually triggering auction status update...');
    await processAllEndedAuctions();
}

// Export for use in other modules
export { processAllEndedAuctions };

