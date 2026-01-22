import { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import config from '../config';
import AppError from '../errors/AppError';
import {
  handleMongooseValidationError,
  handleMongooseCastError,
  handleMongooseDuplicateError,
  handleZodError,
} from '../errors/handleErrors';

// Global error handling middleware
// Catches all errors and sends consistent error response
const globalErrorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  let statusCode = 500;
  let message = 'Something went wrong';
  let errors: Record<string, string> | undefined;

  // Log error in development for debugging
  if (config.env === 'development') {
    console.error('Error:', err);
  }

  // Handle different error types
  if (err instanceof AppError) {
    // Our custom application errors
    statusCode = err.statusCode;
    message = err.message;
  } else if (err instanceof ZodError) {
    // Zod validation errors
    const zodResponse = handleZodError(err);
    statusCode = zodResponse.statusCode;
    message = zodResponse.message;
    errors = zodResponse.errors;
  } else if (err instanceof mongoose.Error.ValidationError) {
    // Mongoose validation errors
    const mongooseResponse = handleMongooseValidationError(err);
    statusCode = mongooseResponse.statusCode;
    message = mongooseResponse.message;
    errors = mongooseResponse.errors;
  } else if (err instanceof mongoose.Error.CastError) {
    // Invalid ObjectId or type cast errors
    const castResponse = handleMongooseCastError(err);
    statusCode = castResponse.statusCode;
    message = castResponse.message;
  } else if (err.code === 11000) {
    // MongoDB duplicate key error
    const duplicateResponse = handleMongooseDuplicateError(err);
    statusCode = duplicateResponse.statusCode;
    message = duplicateResponse.message;
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired';
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    message,
    errors,
    // Include stack trace in development only
    ...(config.env === 'development' && { stack: err.stack }),
  });
};

export default globalErrorHandler;
