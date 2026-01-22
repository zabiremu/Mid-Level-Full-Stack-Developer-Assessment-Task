import mongoose from 'mongoose';
import { ZodError } from 'zod';

interface IErrorResponse {
  statusCode: number;
  message: string;
  errors?: Record<string, string>;
}

// Handle Mongoose validation errors (e.g., required fields, min/max)
export const handleMongooseValidationError = (
  err: mongoose.Error.ValidationError
): IErrorResponse => {
  const errors: Record<string, string> = {};

  Object.keys(err.errors).forEach((key) => {
    errors[key] = err.errors[key].message;
  });

  return {
    statusCode: 400,
    message: 'Validation failed',
    errors,
  };
};

// Handle Mongoose cast errors (e.g., invalid ObjectId)
export const handleMongooseCastError = (err: mongoose.Error.CastError): IErrorResponse => {
  return {
    statusCode: 400,
    message: `Invalid ${err.path}: ${err.value}`,
  };
};

// Handle MongoDB duplicate key errors (code 11000)
export const handleMongooseDuplicateError = (err: any): IErrorResponse => {
  // Extract field name from error message
  const field = Object.keys(err.keyPattern || {})[0] || 'field';
  return {
    statusCode: 409,
    message: `${field} already exists`,
  };
};

// Handle Zod validation errors
export const handleZodError = (err: ZodError): IErrorResponse => {
  const errors: Record<string, string> = {};

  err.errors.forEach((error) => {
    const path = error.path.join('.');
    errors[path] = error.message;
  });

  return {
    statusCode: 400,
    message: 'Validation failed',
    errors,
  };
};
