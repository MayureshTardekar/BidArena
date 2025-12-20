# 🔨 BidArena

> A modern real-time auction platform built with React, TypeScript, and Node.js

[![Live Demo](https://img.shields.io/badge/demo-live-green.svg?style=for-the-badge&logo=vercel)](https://bidarena-git-main-mayuresh0512s-projects.vercel.app/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)
![Node](https://img.shields.io/badge/node-18%2B-green.svg?style=flat-square)
![TypeScript](https://img.shields.io/badge/typescript-5.0-blue.svg?style=flat-square)
![React](https://img.shields.io/badge/react-18.3-61dafb.svg?style=flat-square)

## 🌐 Live Demo
**Check out the live application here:**  
👉 [**https://bidarena-git-main-mayuresh0512s-projects.vercel.app/**](https://bidarena-git-main-mayuresh0512s-projects.vercel.app/)

---

## 📋 Overview

BidArena is a full-stack auction platform where users can create auctions, place bids in real-time, manage orders, and track their activity. It features a secure authentication system, live bidding updates, and a comprehensive user dashboard.

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔐 **Authentication** | Secure JWT-based auth with bcrypt password hashing |
| 🏷️ **Auctions** | Create, edit, and browse auctions with categories & search |
| 💰 **Real-time Bidding** | Place bids with instant validation and dynamic updates |
| 📦 **Order Management** | Complete order lifecycle: Won -> Paid -> Shipped -> Delivered |
| 👤 **User Dashboard** | Track active bids, won auctions, and sales history |
| 🗑️ **Account Deletion** | "Danger Zone" to permanently delete account & data |
| 📱 **Responsive Design** | Fully optimized for mobile, tablet, and desktop |
| 🔔 **Notifications** | Updates for outbids, wins, and auction activity |

## 🛠️ Tech Stack

### Frontend
*   **Framework:** React 18, Vite
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS, Shadcn UI
*   **State/Data:** TanStack Query
*   **Routing:** React Router DOM

### Backend
*   **Runtime:** Node.js
*   **Framework:** Express.js
*   **Database:** MongoDB (via Prisma ORM)
*   **Deployment:** Vercel Serverless Functions

## 🚀 Quick Start (Run Locally)

### Prerequisites
*   Node.js 18+
*   MongoDB (Local or Atlas URL)

### Installation

1.  **Clone repository**
    ```bash
    git clone https://github.com/MayureshTardekar/BidArena1.git
    cd BidArena1/simple-start-page
    ```

2.  **Install Frontend Dependencies**
    ```bash
    npm install
    ```

3.  **Install Backend Dependencies**
    ```bash
    cd backend
    npm install
    cd ..
    ```

4.  **Configure Environment**
    Create a `backend/.env` file:
    ```env
    DATABASE_URL="mongodb+srv://..."
    JWT_SECRET="your_secret_key"
    ```

5.  **Start Development Servers**
    ```bash
    # Run Frontend
    npm run dev

    # Run Backend (in new terminal)
    cd backend
    npm run dev
    ```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login user |
| `DELETE`| `/api/users/me` | Delete account (New) |
| `GET` | `/api/auctions` | List all auctions |
| `POST` | `/api/auctions/:id/bids` | Place bid |

## 📄 License
MIT License.
Developed by Mayuresh Tardekar