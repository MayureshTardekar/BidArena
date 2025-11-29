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
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
            console.log('✅ Connected to Redis');
        }
    } catch (error) {
        console.warn('⚠️  Redis connection failed - continuing without real-time features');
        // Don't crash the server if Redis is unavailable
    }
};

export default redisClient;
