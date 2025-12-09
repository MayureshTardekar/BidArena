import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { startIndexer } from './indexer';
import apiRoutes from './routes';
import { connectRedis } from './services/redis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', apiRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
});

// Start Server
const startServer = async () => {
    try {
        // 1. Try to connect to Redis (optional)
        await connectRedis();

        // 2. Start Indexer (Background Process)
        // Only start indexer if PACKAGE_ID is set, otherwise it will fail
        if (process.env.PACKAGE_ID && process.env.PACKAGE_ID !== '0x0') {
            startIndexer();
        } else {
            console.log('⏭️  Skipping Indexer: PACKAGE_ID not set in .env');
        }

        // 3. Start Express
        app.listen(PORT, () => {
            console.log(`\n🚀 Server running on http://localhost:${PORT}`);
            console.log(`📡 API available at http://localhost:${PORT}/api`);
            console.log(`💚 Health check: http://localhost:${PORT}/health\n`);
        });

    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
