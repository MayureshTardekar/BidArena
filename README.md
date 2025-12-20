# 🔨 BidArena

> A modern real-time auction platform built with React, TypeScript, and Node.js

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-18%2B-green.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.0-blue.svg)
![React](https://img.shields.io/badge/react-18.3-61dafb.svg)

## 📋 Overview

BidArena is a full-stack auction platform where users can create auctions, place bids, manage orders, and track their activity. Built as part of a Web Technologies course project.

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 **Authentication** | Secure JWT-based auth with bcrypt password hashing |
| 🏷️ **Auctions** | Create, edit, and browse auctions with categories |
| 💰 **Bidding** | Place bids with validation and outbid notifications |
| 📦 **Orders** | Complete order lifecycle from win to delivery |
| 💳 **Payments** | Mock payment gateway integration |
| ⭐ **Reviews** | User reputation system with ratings |
| 🔔 **Notifications** | Updates for bids, wins, and activity |
| 🖼️ **Image Upload** | Cloudinary integration for auction images |

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI Framework |
| TypeScript | Type Safety |
| Vite | Build Tool |
| TanStack Query | Data Fetching |
| Tailwind CSS | Styling |
| Shadcn UI | Component Library |
| React Router | Navigation |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express | Web Framework |
| Prisma | ORM |
| MongoDB | Database |
| JWT | Authentication |
| Cloudinary | Image Storage |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/BidArena.git
cd BidArena

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend && npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Setup database
npx prisma generate
npx prisma db push

# Start development servers
cd .. && npm run dev          # Frontend (Terminal 1)
cd backend && npm run dev     # Backend (Terminal 2)
```

## ⚙️ Environment Variables

Create `backend/.env` with the following:

```env
# Database
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/bidarena"

# Authentication
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# Server
PORT=3001
NODE_ENV=development

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login user |
| `GET` | `/api/auth/me` | Get current user |

### Auctions
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/auctions` | List all auctions |
| `POST` | `/api/auctions` | Create auction |
| `GET` | `/api/auctions/:id` | Get auction details |
| `POST` | `/api/auctions/:id/bids` | Place bid |

### Orders & Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/orders` | Get user orders |
| `GET` | `/api/notifications` | Get notifications |

## 📁 Project Structure

```
BidArena/
├── backend/
│   ├── src/
│   │   ├── routes/           # API route handlers
│   │   ├── middleware/       # Auth & validation middleware
│   │   ├── services/         # Business logic
│   │   └── validators/       # Zod validation schemas
│   └── prisma/               # Database schema & migrations
├── src/
│   ├── components/           # React components
│   │   └── ui/               # Shadcn UI components
│   ├── pages/                # Page components
│   ├── contexts/             # React contexts (Auth, etc.)
│   ├── hooks/                # Custom React hooks
│   └── lib/                  # Utilities & API client
├── public/                   # Static assets
└── vercel.json               # Deployment config
```

## 🔒 Security Features

- ✅ JWT token authentication
- ✅ Password hashing with bcrypt
- ✅ CORS protection
- ✅ Helmet security headers
- ✅ Input validation with Zod
- ✅ Rate limiting

## 🌐 Deployment

The application is deployed on Vercel with:
- Frontend: Static build served from `/dist`
- Backend: Serverless functions at `/api/*`

## 📄 License

MIT License - See [LICENSE](./LICENSE) for details.

---

<p align="center">
  Built with ❤️ for Web Technologies Course
</p>
