import { z } from 'zod';

// Auth schemas
export const registerSchema = {
  body: z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    name: z.string().min(2, 'Name must be at least 2 characters')
  })
};

export const loginSchema = {
  body: z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required')
  })
};

// Auction schemas - FIXED: proper structure for validate middleware
export const getAuctionsSchema = {
  query: z.object({
    status: z.enum(['ACTIVE', 'ENDED', 'SETTLED', 'CANCELLED']).optional(),
    categoryId: z.string().optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    search: z.string().optional(),
    page: z.string().optional().default('1'),
    limit: z.string().optional().default('10'),
    sortBy: z.enum(['createdAt', 'currentPrice', 'endTime']).optional().default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
  })
};

export const createAuctionSchema = {
  body: z.object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(100),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url().optional().or(z.literal('')),
    startPrice: z.number().positive('Start price must be positive'),
    buyNowPrice: z.number().positive().optional(),
    reservePrice: z.number().positive().optional(),
    categoryId: z.string().optional(),
    endTime: z.string().datetime('Invalid date format'),
    hasReserve: z.boolean().default(false)
  })
};

export const updateAuctionSchema = {
  params: z.object({
    id: z.string()
  }),
  body: z.object({
    title: z.string().min(3).max(100).optional(),
    description: z.string().max(2000).optional(),
    imageUrl: z.string().url().optional().or(z.literal('')),
    categoryId: z.string().optional(),
    buyNowPrice: z.number().positive().optional()
  })
};

export const getAuctionByIdSchema = {
  params: z.object({
    id: z.string()
  })
};

// Bid schemas
export const placeBidSchema = {
  params: z.object({
    id: z.string()
  }),
  body: z.object({
    amount: z.number().positive('Bid amount must be positive'),
    isAutoBid: z.boolean().default(false),
    maxAmount: z.number().positive().optional()
  })
};

// Buy now schema
export const buyNowSchema = {
  params: z.object({
    id: z.string()
  })
};

// Category schemas
export const createCategorySchema = {
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    description: z.string().optional(),
    imageUrl: z.string().url().optional()
  })
};
