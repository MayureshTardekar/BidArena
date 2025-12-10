import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

// JWT Configuration - Require secret in production
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  console.warn('⚠️  WARNING: JWT_SECRET not set. Using default (INSECURE - only for development)');
}

// Use a default only in development
const SECRET_KEY = JWT_SECRET || 'development-secret-key-change-in-production';

export interface TokenPayload {
    userId: string;
    email: string;
    username: string;
}

/**
 * Hash a password using bcrypt
 * @param password - Plain text password
 * @returns Hashed password
 */
export const hashPassword = async (password: string): Promise<string> => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
};

/**
 * Compare a plain text password with a hashed password
 * @param password - Plain text password
 * @param hashedPassword - Hashed password to compare against
 * @returns True if passwords match, false otherwise
 */
export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
    return bcrypt.compare(password, hashedPassword);
};

/**
 * Generate a JWT token for a user
 * @param payload - User information to encode in token
 * @returns JWT token string
 */
export const generateToken = (payload: TokenPayload): string => {
    if (!SECRET_KEY) {
        throw new Error('JWT_SECRET is not configured');
    }
    // Generate JWT token with expiration
    // expiresIn can be a string (like "7d", "1h") or number (seconds)
    return jwt.sign(payload, SECRET_KEY as jwt.Secret, {
        expiresIn: JWT_EXPIRES_IN as any
    });
};

/**
 * Verify a JWT token and extract payload
 * @param token - JWT token string
 * @returns Decoded token payload
 * @throws Error if token is invalid or expired
 */
export const verifyToken = (token: string): TokenPayload => {
    if (!SECRET_KEY) {
        throw new Error('JWT_SECRET is not configured');
    }
    try {
        return jwt.verify(token, SECRET_KEY as jwt.Secret) as TokenPayload;
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

