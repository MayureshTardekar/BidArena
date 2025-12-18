import { z } from 'zod';

/**
 * Validation schemas for auction endpoints
 */

export const createAuctionSchema = z.object({
  body: z.object({
    title: z.string()
      .min(3, 'Title must be at least 3 characters')
      .max(200, 'Title must be at most 200 characters'),
    description: z.string()
      .max(5000, 'Description must be at most 5000 characters')
      .optional(),
    imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
    startPrice: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Start price must be a positive number'
      }),
    reservePrice: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Reserve price must be a positive number'
      })
      .optional(),
    minIncrement: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Minimum increment must be a positive number'
      }),
    durationHours: z.number()
      .int('Duration must be an integer')
      .min(1, 'Duration must be at least 1 hour')
      .max(720, 'Duration must be at most 720 hours (30 days)'),
    categoryId: z.string().optional(),
    auctionType: z.enum(['STANDARD', 'DUTCH', 'SEALED']).default('STANDARD'),
    buyNowPrice: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Buy now price must be a positive number'
      })
      .optional(),
    hasReserve: z.boolean().optional().default(false)
  })
});

export const updateAuctionSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Auction ID is required')
  }),
  body: z.object({
    title: z.string()
      .min(3, 'Title must be at least 3 characters')
      .max(200, 'Title must be at most 200 characters')
      .optional(),
    description: z.string()
      .max(5000, 'Description must be at most 5000 characters')
      .optional(),
    imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
    categoryId: z.string().optional(),
    buyNowPrice: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Buy now price must be a positive number'
      })
      .optional()
  })
});

export const placeBidSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Auction ID is required')
  }),
  body: z.object({
    amount: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Bid amount must be a positive number'
      }),
    isAutoBid: z.boolean().optional().default(false),
    maxAmount: z.string()
      .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
        message: 'Max amount must be a positive number'
      })
      .optional()
  })
});

export const getAuctionsSchema = z.object({
  query: z.object({
    status: z.enum(['ACTIVE', 'ENDED', 'SETTLED', 'CANCELLED']).optional(),
    categoryId: z.string().optional(),
    auctionType: z.enum(['STANDARD', 'DUTCH', 'SEALED']).optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    search: z.string().optional(),
    page: z.string().regex(/^\d+$/).optional(),
    limit: z.string().regex(/^\d+$/).optional(),
    sortBy: z.enum(['createdAt', 'endTime', 'currentBid', 'startPrice']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional()
  })
});

export const buyNowSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Auction ID is required')
  })
});

