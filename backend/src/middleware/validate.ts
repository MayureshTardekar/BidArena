import { Request, Response, NextFunction } from 'express';
import { z, ZodObject, ZodRawShape, ZodSchema } from 'zod';

/**
 * Type for validation schema - can be either:
 * 1. A plain object with body/query/params ZodSchemas
 * 2. A ZodObject that wraps body/query/params
 */
type ValidationSchema = 
  | { body?: ZodSchema; query?: ZodSchema; params?: ZodSchema }
  | ZodObject<{ body?: ZodSchema; query?: ZodSchema; params?: ZodSchema } & ZodRawShape>;

/**
 * Middleware to validate request body, query, or params using Zod schema
 * Supports both direct objects and ZodObject wrappers
 */
export const validate = (schema: ValidationSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Handle both ZodObject and plain object schemas
      let bodySchema: ZodSchema | undefined;
      let querySchema: ZodSchema | undefined;
      let paramsSchema: ZodSchema | undefined;

      if (schema instanceof ZodObject) {
        // Schema is z.object({ body, query, params })
        const shape = schema.shape;
        bodySchema = shape.body as ZodSchema | undefined;
        querySchema = shape.query as ZodSchema | undefined;
        paramsSchema = shape.params as ZodSchema | undefined;
      } else {
        // Schema is { body?, query?, params? }
        bodySchema = schema.body;
        querySchema = schema.query;
        paramsSchema = schema.params;
      }

      if (bodySchema) {
        req.body = bodySchema.parse(req.body);
      }
      if (querySchema) {
        req.query = querySchema.parse(req.query);
      }
      if (paramsSchema) {
        req.params = paramsSchema.parse(req.params);
      }
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors.map(e => ({
            path: e.path.join('.'),
            message: e.message
          }))
        });
      }
      next(error);
    }
  };
};

