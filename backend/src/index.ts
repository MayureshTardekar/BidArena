import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import apiRoutes from './routes';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import categoryRoutes from './routes/categories';
import notificationRoutes from './routes/notifications';
import orderRoutes from './routes/orders';
import paymentRoutes from './routes/payments';
import reviewRoutes from './routes/reviews';
import { connectRedis } from './services/redis';
import { initializeAuctionStatusJob, stopAuctionStatusJob } from './jobs/updateAuctionStatus';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api', apiRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Start Server
const startServer = async () => {
    try {
        // Try to connect to Redis (optional)
        await connectRedis();

        // Initialize auction status update job
        // Checks every 1 minute for ended auctions and processes them
        const schedulerIntervalMinutes = parseInt(process.env.AUCTION_SCHEDULER_INTERVAL || '1');
        initializeAuctionStatusJob(schedulerIntervalMinutes);

        // Start Express
        app.listen(PORT, () => {
            console.log(`\n🚀 Server running on http://localhost:${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
            console.log(`💚 Health check: http://localhost:${PORT}/health`);
            console.log(`⏰ Auction scheduler: Checking every ${schedulerIntervalMinutes} minute(s)\n`);
        });

        // Graceful shutdown
        process.on('SIGTERM', () => {
            console.log('\n⚠️  SIGTERM received, shutting down gracefully...');
            stopAuctionStatusJob();
            process.exit(0);
        });

        process.on('SIGINT', () => {
            console.log('\n⚠️  SIGINT received, shutting down gracefully...');
            stopAuctionStatusJob();
            process.exit(0);
        });

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
