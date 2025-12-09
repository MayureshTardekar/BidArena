import dotenv from 'dotenv';
import { createClient } from 'redis';

dotenv.config();

const redisClient = createClient({
    url: process.env.REDIS_URL
});

redisClient.on('error', (err) => {
    // Silently log Redis errors - it's optional for now
    if (process.env.NODE_ENV !== 'production') {
        console.warn('⚠️  Redis not available (optional for development)');
    }
});

export const connectRedis = async () => {
    // Skip Redis for now - not needed for demo
    console.warn('⚠️  Redis connection skipped - continuing without real-time features');
};

export default redisClient;
