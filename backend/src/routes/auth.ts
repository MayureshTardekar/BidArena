import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { hashPassword, comparePassword, generateToken } from '../services/auth';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimit';
import { asyncHandler } from '../middleware/errorHandler';
import { registerSchema, loginSchema, updateProfileSchema } from '../validators/auth.validator';

const router = Router();
const prisma = new PrismaClient();

// POST /api/auth/register
// Register a new user with email, username, password, and optional profile fields
router.post('/register', authLimiter, validate(registerSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { 
            email, 
            username, 
            password, 
            name,
            phone,
            address,
            city,
            state,
            zipCode,
            country
        } = req.body;

        // Validation: Required fields
        if (!email || !username || !password) {
            return res.status(400).json({ error: 'Email, username, and password are required' });
        }

        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: 'Invalid email format' });
        }

        // Password validation
        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters' });
        }

        // Username validation (alphanumeric and underscore only)
        const usernameRegex = /^[a-zA-Z0-9_]+$/;
        if (!usernameRegex.test(username)) {
            return res.status(400).json({ error: 'Username can only contain letters, numbers, and underscores' });
        }

        // Check if user already exists (email or username)
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email },
                    { username }
                ]
            }
        });

        if (existingUser) {
            return res.status(400).json({ error: 'User with this email or username already exists' });
        }

        // Hash password using bcrypt
        const hashedPassword = await hashPassword(password);

        // Create user with all provided fields
        const user = await prisma.user.create({
            data: {
                email,
                username,
                password: hashedPassword,
                name: name || null,
                phone: phone || null,
                address: address || null,
                city: city || null,
                state: state || null,
                zipCode: zipCode || null,
                country: country || null
            },
            select: {
                id: true,
                email: true,
                username: true,
                name: true,
                phone: true,
                avatar: true,
                address: true,
                city: true,
                state: true,
                zipCode: true,
                country: true,
                reputation: true,
                isVerified: true,
                createdAt: true
            }
        });

        // Generate JWT token for immediate authentication
        const token = generateToken({
            userId: user.id,
            email: user.email,
            username: user.username
        });

        res.status(201).json({
            message: 'User registered successfully',
            user,
            token
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ error: 'Failed to register user' });
    }
}));

// POST /api/auth/login
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        // Find user
        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Verify password
        const isValidPassword = await comparePassword(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate token
        const token = generateToken({
            userId: user.id,
            email: user.email,
            username: user.username
        });

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                name: user.name,
                reputation: user.reputation,
                createdAt: user.createdAt
            },
            token
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Failed to login' });
    }
}));

// GET /api/auth/me (Protected route)
// Get current authenticated user's profile information
router.get('/me', authenticate, asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                username: true,
                name: true,
                phone: true,
                avatar: true,
                address: true,
                city: true,
                state: true,
                zipCode: true,
                country: true,
                reputation: true,
                isVerified: true,
                verifiedAt: true,
                createdAt: true
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        console.error('Get user error:', error);
        res.status(500).json({ error: 'Failed to fetch user' });
    }
}));

// PUT /api/auth/profile (Protected route)
// Update user profile information
router.put('/profile', authenticate, validate(updateProfileSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized' });
        }

        const {
            name,
            phone,
            avatar,
            address,
            city,
            state,
            zipCode,
            country
        } = req.body;

        // Update user profile (only provided fields)
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                ...(name !== undefined && { name }),
                ...(phone !== undefined && { phone }),
                ...(avatar !== undefined && { avatar }),
                ...(address !== undefined && { address }),
                ...(city !== undefined && { city }),
                ...(state !== undefined && { state }),
                ...(zipCode !== undefined && { zipCode }),
                ...(country !== undefined && { country })
            },
            select: {
                id: true,
                email: true,
                username: true,
                name: true,
                phone: true,
                avatar: true,
                address: true,
                city: true,
                state: true,
                zipCode: true,
                country: true,
                reputation: true,
                isVerified: true,
                createdAt: true,
                updatedAt: true
            }
        });

        res.json({
            message: 'Profile updated successfully',
            user: updatedUser
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
}));

export default router;

