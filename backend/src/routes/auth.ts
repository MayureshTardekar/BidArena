import { PrismaClient } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { authLimiter } from '../middleware/rateLimit';
import { validate } from '../middleware/validate';
import { comparePassword, generateToken, hashPassword } from '../services/auth';
import { loginSchema, registerSchema, updateProfileSchema } from '../validators/auth.validator';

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

        // Strong password validation
        if (password.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters long' });
        }
        if (!/[A-Z]/.test(password)) {
            return res.status(400).json({ error: 'Password must contain at least one uppercase letter' });
        }
        if (!/[a-z]/.test(password)) {
            return res.status(400).json({ error: 'Password must contain at least one lowercase letter' });
        }
        if (!/\d/.test(password)) {
            return res.status(400).json({ error: 'Password must contain at least one number' });
        }
        // Check for common weak passwords
        const commonPasswords = ['password', '12345678', 'qwerty', 'abc123', 'password123'];
        if (commonPasswords.includes(password.toLowerCase())) {
            return res.status(400).json({ error: 'This password is too common. Please choose a stronger password' });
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

        // Generate email verification token
        const { generateToken: generateEmailToken, sendVerificationEmail } = await import('../services/emailService');
        const verificationToken = generateEmailToken(32);
        const verificationExpires = new Date();
        verificationExpires.setHours(verificationExpires.getHours() + 24); // 24 hours expiry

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
                country: country || null,
                emailVerificationToken: verificationToken,
                emailVerificationExpires: verificationExpires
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

        // Send verification email (async, don't wait)
        sendVerificationEmail(user.email, verificationToken).catch(err => {
            console.error('Failed to send verification email:', err);
        });

        // Generate JWT token for immediate authentication
        const token = generateToken({
            userId: user.id,
            email: user.email,
            username: user.username
        });

        res.status(201).json({
            message: 'User registered successfully. Please check your email to verify your account.',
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
                balance: user.balance,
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
                balance: true,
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
            username,
            name,
            phone,
            avatar,
            address,
            city,
            state,
            zipCode,
            country
        } = req.body;

        // If username is being updated, check for uniqueness
        if (username !== undefined) {
            // Validate username format
            const usernameRegex = /^[a-zA-Z0-9_]+$/;
            if (!usernameRegex.test(username)) {
                return res.status(400).json({ error: 'Username can only contain letters, numbers, and underscores' });
            }
            if (username.length < 3 || username.length > 30) {
                return res.status(400).json({ error: 'Username must be 3-30 characters' });
            }

            // Check if username is taken by another user
            const existingUser = await prisma.user.findFirst({
                where: {
                    username,
                    NOT: { id: userId }
                }
            });

            if (existingUser) {
                return res.status(400).json({ error: 'Username is already taken' });
            }
        }

        // Update user profile (only provided fields)
        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                ...(username !== undefined && { username }),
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

// POST /api/auth/verify-email
// Verify email with token
router.post('/verify-email', authLimiter, asyncHandler(async (req: Request, res: Response) => {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({ error: 'Verification token is required' });
        }

        // Find user with this token
        const user = await prisma.user.findFirst({
            where: {
                emailVerificationToken: token,
                emailVerificationExpires: { gt: new Date() }
            }
        });

        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired verification token' });
        }

        // Verify user
        await prisma.user.update({
            where: { id: user.id },
            data: {
                isVerified: true,
                verifiedAt: new Date(),
                emailVerificationToken: null,
                emailVerificationExpires: null
            }
        });

        res.json({
            message: 'Email verified successfully',
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                isVerified: true
            }
        });
    } catch (error) {
        console.error('Email verification error:', error);
        res.status(500).json({ error: 'Failed to verify email' });
    }
}));

// POST /api/auth/resend-verification
// Resend verification email
router.post('/resend-verification', authLimiter, asyncHandler(async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            // Don't reveal if user exists (security)
            return res.json({ message: 'If an account exists, a verification email has been sent' });
        }

        if (user.isVerified) {
            return res.status(400).json({ error: 'Email is already verified' });
        }

        // Generate new token
        const { generateToken: generateEmailToken, sendVerificationEmail } = await import('../services/emailService');
        const verificationToken = generateEmailToken(32);
        const verificationExpires = new Date();
        verificationExpires.setHours(verificationExpires.getHours() + 24);

        // Update user with new token
        await prisma.user.update({
            where: { id: user.id },
            data: {
                emailVerificationToken: verificationToken,
                emailVerificationExpires: verificationExpires
            }
        });

        // Send email
        sendVerificationEmail(user.email, verificationToken).catch(err => {
            console.error('Failed to send verification email:', err);
        });

        res.json({ message: 'Verification email sent' });
    } catch (error) {
        console.error('Resend verification error:', error);
        res.status(500).json({ error: 'Failed to resend verification email' });
    }
}));

// POST /api/auth/forgot-password
// Request password reset
router.post('/forgot-password', authLimiter, asyncHandler(async (req: Request, res: Response) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ error: 'Email is required' });
        }

        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            // Don't reveal if user exists (security)
            return res.json({ message: 'If an account exists, a password reset email has been sent' });
        }

        // Generate reset token
        const { generateToken: generateResetToken, sendPasswordResetEmail } = await import('../services/emailService');
        const resetToken = generateResetToken(32);
        const resetExpires = new Date();
        resetExpires.setHours(resetExpires.getHours() + 1); // 1 hour expiry

        // Update user with reset token
        await prisma.user.update({
            where: { id: user.id },
            data: {
                passwordResetToken: resetToken,
                passwordResetExpires: resetExpires
            }
        });

        // Send email
        sendPasswordResetEmail(user.email, resetToken).catch(err => {
            console.error('Failed to send password reset email:', err);
        });

        res.json({ message: 'If an account exists, a password reset email has been sent' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ error: 'Failed to process password reset request' });
    }
}));

// POST /api/auth/reset-password
// Reset password with token
router.post('/reset-password', authLimiter, asyncHandler(async (req: Request, res: Response) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ error: 'Token and new password are required' });
        }

        // Strong password validation
        if (newPassword.length < 8) {
            return res.status(400).json({ error: 'Password must be at least 8 characters long' });
        }
        if (!/[A-Z]/.test(newPassword)) {
            return res.status(400).json({ error: 'Password must contain at least one uppercase letter' });
        }
        if (!/[a-z]/.test(newPassword)) {
            return res.status(400).json({ error: 'Password must contain at least one lowercase letter' });
        }
        if (!/\d/.test(newPassword)) {
            return res.status(400).json({ error: 'Password must contain at least one number' });
        }

        // Find user with valid token
        const user = await prisma.user.findFirst({
            where: {
                passwordResetToken: token,
                passwordResetExpires: { gt: new Date() }
            }
        });

        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired reset token' });
        }

        // Hash new password
        const hashedPassword = await hashPassword(newPassword);

        // Update password and clear reset token
        await prisma.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword,
                passwordResetToken: null,
                passwordResetExpires: null
            }
        });

        res.json({ message: 'Password reset successfully' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ error: 'Failed to reset password' });
    }
}));

export default router;

