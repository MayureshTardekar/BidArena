import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import { initializeAuctionStatusJob, stopAuctionStatusJob } from './jobs/updateAuctionStatus';
import { initializeWeeklyResetJob, stopWeeklyResetJob, getDaysUntilReset } from './jobs/weeklyBalanceReset';
import { authenticate } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';
import { apiLimiter } from './middleware/rateLimit';
import apiRoutes, { seedIfEmpty } from './routes';
import authRoutes from './routes/auth';
import categoryRoutes from './routes/categories';
import notificationRoutes from './routes/notifications';
import orderRoutes from './routes/orders';
import paymentRoutes from './routes/payments';
import reviewRoutes from './routes/reviews';
import statsRoutes from './routes/stats';
import uploadRoutes from './routes/upload';
import userRoutes from './routes/users';
import { connectRedis } from './services/redis';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false
}));

// CORS configuration
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ['http://localhost:8080', 'http://localhost:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // In production, reject requests with no origin (prevents CSRF from tools like Postman)
    if (!origin) {
      if (process.env.NODE_ENV === 'production') {
        return callback(new Error('CORS: Origin header required in production'));
      }
      // Allow in development for tools like Postman, curl, etc.
      return callback(null, true);
    }

    // Check if origin is allowed
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else if (process.env.NODE_ENV === 'development') {
      // In development, allow localhost variations
      if (origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Per-Page'],
  maxAge: 86400 // 24 hours - reduces preflight requests
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(requestLogger);
}

// Apply rate limiting to all API routes
app.use('/api', apiLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api', apiRoutes);

// Health Check - minimal info in production
app.get('/health', (req, res) => {
  const healthData: any = {
    status: 'ok',
    timestamp: new Date().toISOString()
  };

  // Only expose detailed info in development
  if (process.env.NODE_ENV === 'development') {
    healthData.uptime = process.uptime();
    healthData.environment = process.env.NODE_ENV || 'development';
    healthData.version = process.env.npm_package_version || 'unknown';
  }

  res.json(healthData);
});

// Detailed health check for monitoring (protected)
app.get('/health/detailed', authenticate, (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start Server
const startServer = async () => {
  try {
    // Try to connect to Redis (optional)
    await connectRedis();

    // Seed database if empty (non-blocking, runs in background)
    seedIfEmpty().catch(err => {
      console.warn('⚠️  Database seeding skipped:', err.message);
    });

    // Initialize auction status update job (non-blocking)
    // Checks every 1 minute for ended auctions and processes them
    // Will handle database connection errors gracefully
    // Initialize optional scheduler
    const schedulerIntervalMinutes = parseInt(process.env.AUCTION_SCHEDULER_INTERVAL || '1');
    try {
      initializeAuctionStatusJob(schedulerIntervalMinutes);
    } catch (error: any) {
      console.warn('⚠️  Auction scheduler initialization failed (non-critical):', error.message || error);
    }

    // Initialize weekly balance reset job
    try {
      initializeWeeklyResetJob();
    } catch (error: any) {
      console.warn('⚠️  Weekly reset job initialization failed (non-critical):', error.message || error);
    }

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
      stopWeeklyResetJob();
      process.exit(0);
    });

    process.on('SIGINT', () => {
      console.log('\n⚠️  SIGINT received, shutting down gracefully...');
      stopAuctionStatusJob();
      stopWeeklyResetJob();
      process.exit(0);
    });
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

// Export app for Vercel
export default app;

// Only start the server if we're not in a Vercel environment
// or if we want to force it (e.g. for Render/Railway if we ever switch)
if (!process.env.VERCEL) {
  startServer();
}
