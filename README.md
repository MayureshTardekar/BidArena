# 🎯 BidArena - Online Auction Platform

A full-stack auction platform built with React, TypeScript, Express, and MongoDB. Users can create auctions, place bids, manage orders, and track their activity.

## ✨ Features

- 🔐 **Authentication & Authorization** - Secure JWT-based auth with bcrypt password hashing
- 🏷️ **Auction Management** - Create, edit, and manage auctions with categories
- 💰 **Bidding System** - Real-time bidding with auto-bid support
- 📦 **Order Management** - Complete order lifecycle from auction win to delivery
- 💳 **Payment Processing** - Mock payment gateway integration
- ⭐ **Reviews & Ratings** - User reputation system with reviews
- 🔔 **Notifications** - Real-time notifications for bids, wins, and updates
- 📱 **Responsive Design** - Modern UI with dark theme and gradient accents
- 🔍 **Search & Filter** - Advanced filtering by category, price, status, and more

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router** for navigation
- **TanStack Query** for data fetching
- **Shadcn UI** for components
- **Tailwind CSS** for styling
- **Zod** for validation

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Prisma** as ORM
- **MongoDB** for database
- **JWT** for authentication
- **Bcrypt** for password hashing
- **Zod** for validation
- **Helmet** for security
- **Express Rate Limit** for rate limiting

## 📁 Project Structure

```
BidArena/
├── backend/
│   ├── src/
│   │   ├── routes/          # API routes
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── services/         # Business logic
│   │   ├── validators/       # Zod schemas
│   │   └── jobs/             # Scheduled tasks
│   ├── prisma/
│   │   └── schema.prisma     # Database schema
│   └── package.json
├── src/
│   ├── components/           # React components
│   ├── pages/                # Page components
│   ├── contexts/            # React contexts
│   ├── lib/                  # Utilities & API client
│   └── hooks/                # Custom hooks
└── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd BidArena
   ```

2. **Install dependencies**
   ```bash
   # Install frontend dependencies
   npm install
   
   # Install backend dependencies
   cd backend
   npm install
   ```

3. **Set up environment variables**
   
   Create `backend/.env`:
   ```env
   DATABASE_URL="mongodb://localhost:27017/bidarena"
   JWT_SECRET="your-secret-key-change-this"
   JWT_EXPIRES_IN="7d"
   PORT=3001
   NODE_ENV=development
   FRONTEND_URL=http://localhost:8080
   ```
   
   Create `.env` in root:
   ```env
   VITE_API_URL=http://localhost:3001/api
   ```

4. **Set up database**
   ```bash
   cd backend
   npx prisma generate
   npx prisma db push
   ```

5. **Start development servers**
   
   Backend:
   ```bash
   cd backend
   npm run dev
   ```
   
   Frontend (in new terminal):
   ```bash
   npm run dev
   ```

6. **Open the application**
   - Frontend: http://localhost:8080
   - Backend API: http://localhost:3001/api
   - Health Check: http://localhost:3001/health

## 📚 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Auctions
- `GET /api/auctions` - List auctions (with filters)
- `GET /api/auctions/:id` - Get auction details
- `POST /api/auctions` - Create auction (protected)
- `POST /api/auctions/:id/bids` - Place bid (protected)
- `GET /api/auctions/:id/bids` - Get bid history

### Users
- `GET /api/users/me/auctions` - Get user's auctions (protected)
- `GET /api/users/me/bids` - Get user's bids (protected)
- `GET /api/users/me/won` - Get won auctions (protected)
- `GET /api/users/me/watchlist` - Get watchlist (protected)
- `POST /api/users/me/watchlist/:auctionId` - Add to watchlist (protected)
- `DELETE /api/users/me/watchlist/:auctionId` - Remove from watchlist (protected)

### Orders
- `GET /api/orders` - Get user's orders (protected)
- `GET /api/orders/:id` - Get order details (protected)
- `PUT /api/orders/:id/status` - Update order status (protected)

### Payments
- `POST /api/payments/create` - Create payment intent (protected)
- `POST /api/payments/verify` - Verify payment (protected)

### Notifications
- `GET /api/notifications` - Get user notifications (protected)
- `PUT /api/notifications/:id/read` - Mark as read (protected)
- `PUT /api/notifications/read-all` - Mark all as read (protected)
- `DELETE /api/notifications/:id` - Delete notification (protected)

## 🔒 Security Features

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Rate limiting on all endpoints
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Input validation with Zod
- ✅ Centralized error handling
- ✅ Request logging

## 🧪 Testing

```bash
# Backend
cd backend
npm run build
npm start

# Frontend
npm run build
npm run preview
```

## 📦 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Vercel

1. **Backend:**
   ```bash
   cd backend
   vercel --prod
   ```

2. **Frontend:**
   ```bash
   vercel --prod
   ```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

This project is for educational purposes.

## 👨‍💻 Author

Built as a college project for Web Technologies course.

---

**Note:** This is a college project. Payment processing is mocked for demonstration purposes.
