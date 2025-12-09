# BidArena Backend Setup Guide

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

## Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Database
DATABASE_URL=mongodb://localhost:27017/bidarena

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3001

# Redis (Optional)
REDIS_URL=redis://localhost:6379

# Environment
NODE_ENV=development
```

**Important:** 
- Replace `JWT_SECRET` with a strong random string for production
- Update `DATABASE_URL` if using MongoDB Atlas or a different MongoDB instance
- Format: `mongodb://[username:password@]host[:port]/[database]`

### 3. Set Up MongoDB

#### Option A: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/bidarena`

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Get your connection string
4. Update `DATABASE_URL` in `.env`

### 4. Run Prisma Migration

```bash
# Generate Prisma Client
npx prisma generate

# Push schema to database (for initial setup)
npx prisma db push

# Or use migrations (recommended for production)
npx prisma migrate dev --name init_mongodb
```

### 5. Start the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm run build
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
  - Body: `{ email, username, password, name? }`
  
- `POST /api/auth/login` - Login user
  - Body: `{ email, password }`
  
- `GET /api/auth/me` - Get current user (requires authentication)
  - Headers: `Authorization: Bearer <token>`

### Auctions

- `GET /api/auctions` - List all auctions
  - Query params: `status?`, `limit?`, `offset?`
  
- `GET /api/auctions/:id` - Get auction details
  
- `POST /api/auctions` - Create auction (requires authentication)
  - Body: `{ title, description, imageUrl?, startPrice, reservePrice, minIncrement, durationHours }`
  
- `POST /api/auctions/:id/bids` - Place a bid (requires authentication)
  - Body: `{ amount }`
  
- `GET /api/auctions/:id/bids` - Get bids for an auction

## Testing the API

### 1. Register a User

```bash
curl -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "password123",
    "name": "Test User"
  }'
```

### 2. Login

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

Save the token from the response.

### 3. Create an Auction

```bash
curl -X POST http://localhost:3001/api/auctions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "title": "Test Auction",
    "description": "This is a test auction",
    "startPrice": "100",
    "reservePrice": "500",
    "minIncrement": "10",
    "durationHours": 24
  }'
```

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string format
- Verify network access if using cloud MongoDB

### Prisma Issues
- Run `npx prisma generate` after schema changes
- Use `npx prisma studio` to view database data

### Authentication Issues
- Ensure JWT_SECRET is set in `.env`
- Check token expiration settings
- Verify Authorization header format: `Bearer <token>`

