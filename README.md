# BidArena

> A modern online auction platform built with React, TypeScript, and Node.js

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-18%2B-green.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.0-blue.svg)

## Overview

BidArena is a full-stack auction platform where users can create auctions, place bids, manage orders, and track their activity in real-time.

## Features

| Feature | Description |
|---------|-------------|
| **Authentication** | Secure JWT-based auth with bcrypt password hashing |
| **Auctions** | Create, edit, and browse auctions with categories |
| **Bidding** | Real-time bidding with auto-bid support |
| **Orders** | Complete order lifecycle from win to delivery |
| **Payments** | Mock payment gateway integration |
| **Reviews** | User reputation system with ratings |
| **Notifications** | Real-time updates for bids, wins, and activity |

## Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- TanStack Query
- Tailwind CSS + Shadcn UI
- React Router

### Backend
- Node.js + Express
- Prisma ORM
- MongoDB
- JWT Authentication

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB

### Installation

```bash
# Clone repository
git clone <repository-url>
cd BidArena

# Install dependencies
npm install
cd backend && npm install

# Configure environment
cp backend/.env.example backend/.env
# Edit .env with your MongoDB URL and JWT secret

# Setup database
cd backend
npx prisma generate
npx prisma db push

# Start development servers
npm run dev          # Frontend (Terminal 1)
cd backend && npm run dev  # Backend (Terminal 2)
```

### Environment Variables

**Backend** (`backend/.env`):
```env
DATABASE_URL="mongodb://localhost:27017/bidarena"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=3001
FRONTEND_URL=http://localhost:8080
```

**Frontend** (`.env`):
```env
VITE_API_URL=http://localhost:3001/api
```

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register user |
| `POST` | `/api/auth/login` | Login user |
| `GET` | `/api/auctions` | List auctions |
| `POST` | `/api/auctions` | Create auction |
| `POST` | `/api/auctions/:id/bids` | Place bid |
| `GET` | `/api/orders` | Get user orders |
| `GET` | `/api/notifications` | Get notifications |

## Project Structure

```
BidArena/
├── backend/
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── middleware/   # Auth & validation
│   │   ├── services/     # Business logic
│   │   └── validators/   # Zod schemas
│   └── prisma/           # Database schema
├── src/
│   ├── components/       # React components
│   ├── pages/            # Page components
│   ├── contexts/         # React contexts
│   ├── hooks/            # Custom hooks
│   └── lib/              # Utilities
└── public/               # Static assets
```

## Security

- JWT authentication
- Password hashing (bcrypt)
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation (Zod)

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed instructions.

## License

MIT License - See [LICENSE](./LICENSE) for details.

---

<p align="center">Built with ❤️ for Web Technologies Course</p>
