/**
 * Email Service
 * 
 * Handles email sending for:
 * - Email verification
 * - Password reset
 * - Notifications (optional)
 * 
 * Note: For production, integrate with services like:
 * - SendGrid
 * - AWS SES
 * - Nodemailer with SMTP
 * - Mailgun
 */

/**
 * Send verification email
 * In production, this would send an actual email
 * For now, it logs the verification link
 */
export async function sendVerificationEmail(email: string, token: string): Promise<void> {
    try {
        const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${token}`;
        
        // In production, use actual email service:
        // await emailClient.send({
        //     to: email,
        //     subject: 'Verify your BidArena account',
        //     html: `Click here to verify: ${verificationUrl}`
        // });
        
        console.log(`📧 Verification email for ${email}: ${verificationUrl}`);
        // For development, you can check console for the link
    } catch (error) {
        console.error('Failed to send verification email:', error);
        throw error;
    }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(email: string, token: string): Promise<void> {
    try {
        const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
        
        // In production, use actual email service
        console.log(`📧 Password reset email for ${email}: ${resetUrl}`);
        // For development, you can check console for the link
    } catch (error) {
        console.error('Failed to send password reset email:', error);
        throw error;
    }
}

/**
 * Generate a random token for email verification or password reset
 */
export function generateToken(length: number = 32): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    for (let i = 0; i < length; i++) {
        token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
}
