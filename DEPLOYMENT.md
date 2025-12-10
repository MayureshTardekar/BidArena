# BidArena - Deployment Guide

## 🚀 Vercel Deployment

### Prerequisites
- Vercel account
- MongoDB Atlas account (or other MongoDB instance)
- Node.js 18+ installed locally

### Backend Deployment

1. **Prepare Environment Variables**
   - Copy `backend/.env.example` to `backend/.env`
   - Fill in all required values:
     ```env
     DATABASE_URL="your-mongodb-connection-string"
     JWT_SECRET="generate-a-strong-random-secret"
     JWT_EXPIRES_IN="7d"
     PORT=3001
     NODE_ENV=production
     FRONTEND_URL="https://your-frontend-domain.vercel.app"
     REDIS_URL="your-redis-url" # Optional
     AUCTION_SCHEDULER_INTERVAL=1
     ```

2. **Deploy to Vercel**
   ```bash
   cd backend
   vercel --prod
   ```
   
   Or connect your GitHub repo to Vercel:
   - Go to Vercel Dashboard
   - Import your repository
   - Set Root Directory to `backend`
   - Add all environment variables
   - Deploy

3. **Generate JWT Secret**
   ```bash
   # On Linux/Mac
   openssl rand -base64 32
   
   # On Windows (PowerShell)
   [Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
   ```

### Frontend Deployment

1. **Prepare Environment Variables**
   - Copy `.env.example` to `.env`
   - Set your backend API URL:
     ```env
     VITE_API_URL=https://your-backend-api.vercel.app/api
     ```

2. **Build Locally (Optional)**
   ```bash
   npm run build
   ```

3. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```
   
   Or via Vercel Dashboard:
   - Import repository
   - Set Root Directory to root (not `frontend`)
   - Add environment variable: `VITE_API_URL`
   - Deploy

### Environment Variables Setup in Vercel

#### Backend Project:
- `DATABASE_URL` - MongoDB connection string
- `JWT_SECRET` - Strong random secret (32+ characters)
- `JWT_EXPIRES_IN` - Token expiration (default: "7d")
- `PORT` - Server port (default: 3001, Vercel auto-assigns)
- `NODE_ENV` - Set to "production"
- `FRONTEND_URL` - Your frontend domain (comma-separated for multiple)
- `REDIS_URL` - Optional Redis connection
- `AUCTION_SCHEDULER_INTERVAL` - Minutes between scheduler runs (default: 1)

#### Frontend Project:
- `VITE_API_URL` - Your backend API URL (e.g., `https://api.yourapp.com/api`)

### Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get connection string
4. Replace `<password>` and `<dbname>` in connection string
5. Add your IP to whitelist (or use 0.0.0.0/0 for Vercel)
6. Copy connection string to `DATABASE_URL`

### Post-Deployment Checklist

- [ ] Backend health check: `https://your-api.vercel.app/health`
- [ ] Frontend loads correctly
- [ ] User registration works
- [ ] User login works
- [ ] Auctions can be created
- [ ] Bidding works
- [ ] CORS allows frontend domain
- [ ] Environment variables are set correctly
- [ ] Database connection is working
- [ ] JWT tokens are being generated

### Troubleshooting

**Backend Issues:**
- Check Vercel function logs
- Verify environment variables
- Check MongoDB connection
- Verify CORS settings match frontend URL

**Frontend Issues:**
- Check browser console for errors
- Verify `VITE_API_URL` is correct
- Check network tab for API calls
- Ensure backend is deployed and accessible

**CORS Errors:**
- Add frontend URL to `FRONTEND_URL` in backend
- Restart backend after changing CORS settings
- Check browser console for specific CORS error

**Database Connection:**
- Verify MongoDB Atlas IP whitelist
- Check connection string format
- Verify database user permissions
- Check Vercel logs for connection errors

### Production Best Practices

1. **Security:**
   - Use strong JWT secrets (32+ characters)
   - Enable HTTPS (automatic on Vercel)
   - Set proper CORS origins
   - Use environment variables for all secrets
   - Enable rate limiting (already configured)

2. **Performance:**
   - Enable Redis caching (optional)
   - Optimize database queries
   - Use CDN for static assets (automatic on Vercel)
   - Monitor API response times

3. **Monitoring:**
   - Set up Vercel Analytics
   - Monitor error logs
   - Track API usage
   - Set up uptime monitoring

### Support

For issues or questions:
1. Check Vercel logs
2. Check browser console
3. Verify environment variables
4. Review this deployment guide

