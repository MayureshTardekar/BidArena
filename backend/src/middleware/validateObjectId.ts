import { Request, Response, NextFunction } from 'express';

/**
 * ObjectId validation middleware
 * Validates MongoDB ObjectId format to prevent errors and potential NoSQL injection
 */
const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export const validateObjectId = (paramName: string = 'id') => {
    return (req: Request, res: Response, next: NextFunction) => {
        const id = req.params[paramName];
        
        if (id && !OBJECT_ID_REGEX.test(id)) {
            return res.status(400).json({ 
                error: `Invalid ${paramName} format` 
            });
        }
        
        next();
    };
};

