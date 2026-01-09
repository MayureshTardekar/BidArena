/**
 * Weekly Balance Reset Job
 * 
 * This job is responsible for:
 * - Resetting all user balances to a base amount weekly
 * - Running on a configurable day (default: Sunday at midnight)
 * - Logging reset activities for audit purposes
 * 
 * Environment variables:
 * - WEEKLY_RESET_ENABLED: true/false (default: true)
 * - WEEKLY_RESET_AMOUNT: Amount to reset to (default: 100)
 * - WEEKLY_RESET_DAY: Day of week 0-6, 0=Sunday (default: 0)
 */

import prisma from '../lib/prisma';

// Store scheduler interval reference
let resetInterval: NodeJS.Timeout | null = null;
let lastResetDate: Date | null = null;

/**
 * Get the next reset date based on configuration
 */
export function getNextResetDate(): Date {
    const resetDay = parseInt(process.env.WEEKLY_RESET_DAY || '0'); // 0 = Sunday
    const now = new Date();
    const currentDay = now.getDay();
    
    // Calculate days until next reset day
    let daysUntilReset = resetDay - currentDay;
    if (daysUntilReset <= 0) {
        daysUntilReset += 7; // Next week
    }
    
    const nextReset = new Date(now);
    nextReset.setDate(now.getDate() + daysUntilReset);
    nextReset.setHours(0, 0, 0, 0); // Midnight
    
    return nextReset;
}

/**
 * Get days until next reset
 */
export function getDaysUntilReset(): number {
    const nextReset = getNextResetDate();
    const now = new Date();
    const diffTime = nextReset.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

/**
 * Reset all user balances to the configured amount
 */
export async function resetAllBalances(): Promise<{ usersReset: number; resetAmount: number }> {
    const resetAmount = parseInt(process.env.WEEKLY_RESET_AMOUNT || '100');
    
    console.log(`💰 Starting weekly balance reset to $${resetAmount}...`);
    
    try {
        // Update all users' balances
        const result = await prisma.user.updateMany({
            data: {
                balance: resetAmount.toString()
            }
        });
        
        console.log(`✅ Reset ${result.count} users' balances to $${resetAmount}`);
        lastResetDate = new Date();
        
        return {
            usersReset: result.count,
            resetAmount
        };
    } catch (error) {
        console.error('❌ Failed to reset balances:', error);
        throw error;
    }
}

/**
 * Check if it's time to reset balances
 */
function shouldResetToday(): boolean {
    const resetDay = parseInt(process.env.WEEKLY_RESET_DAY || '0');
    const now = new Date();
    const currentDay = now.getDay();
    const currentHour = now.getHours();
    
    // Reset at midnight on the configured day
    if (currentDay !== resetDay) {
        return false;
    }
    
    // Only reset once per day (between midnight and 1am)
    if (currentHour !== 0) {
        return false;
    }
    
    // Check if we already reset today
    if (lastResetDate) {
        const lastResetDay = lastResetDate.toDateString();
        const today = now.toDateString();
        if (lastResetDay === today) {
            return false; // Already reset today
        }
    }
    
    return true;
}

/**
 * Job function that runs periodically to check for reset
 */
async function checkAndResetBalances(): Promise<void> {
    const isEnabled = process.env.WEEKLY_RESET_ENABLED !== 'false';
    
    if (!isEnabled) {
        return;
    }
    
    if (shouldResetToday()) {
        try {
            await resetAllBalances();
        } catch (error) {
            console.error('❌ Weekly balance reset failed:', error);
        }
    }
}

/**
 * Initialize the weekly balance reset job
 * Checks every hour if it's time to reset
 */
export function initializeWeeklyResetJob(): void {
    const isEnabled = process.env.WEEKLY_RESET_ENABLED !== 'false';
    
    if (!isEnabled) {
        console.log('⏸️  Weekly balance reset job is disabled');
        return;
    }
    
    const resetAmount = parseInt(process.env.WEEKLY_RESET_AMOUNT || '100');
    const resetDay = parseInt(process.env.WEEKLY_RESET_DAY || '0');
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    
    console.log(`📅 Initializing weekly balance reset job...`);
    console.log(`   Reset day: ${days[resetDay]} at midnight`);
    console.log(`   Reset amount: $${resetAmount}`);
    console.log(`   Days until next reset: ${getDaysUntilReset()}`);
    
    // Check every hour
    resetInterval = setInterval(checkAndResetBalances, 60 * 60 * 1000);
    
    // Also run immediately to catch any missed resets
    checkAndResetBalances();
    
    console.log('✅ Weekly balance reset job initialized');
}

/**
 * Stop the weekly balance reset job
 */
export function stopWeeklyResetJob(): void {
    if (resetInterval) {
        clearInterval(resetInterval);
        resetInterval = null;
        console.log('✅ Weekly balance reset job stopped');
    }
}

/**
 * Manually trigger balance reset (for testing/admin)
 */
export async function manualBalanceReset(): Promise<{ usersReset: number; resetAmount: number }> {
    console.log('🔄 Manually triggering balance reset...');
    return await resetAllBalances();
}
