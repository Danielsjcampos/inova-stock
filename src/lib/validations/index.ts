// Re-export all validation schemas
export * from './product';
export * from './customer';
export * from './supplier';
export * from './invoice';
export * from './bill';
export * from './common';

// Utility function to validate data with Zod
import { z } from 'zod';
import { ValidationError } from '../errors';

export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const firstError = error.errors[0];
      throw new ValidationError(
        firstError.message,
        firstError.path.join('.')
      );
    }
    throw error;
  }
}

// Utility function to safely validate data
export function safeValidateData<T>(
  schema: z.ZodSchema<T>, 
  data: unknown
): { success: true; data: T } | { success: false; error: ValidationError } {
  try {
    const validatedData = validateData(schema, data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof ValidationError) {
      return { success: false, error };
    }
    return { 
      success: false, 
      error: new ValidationError('Erro de validação desconhecido', 'unknown') 
    };
  }
}