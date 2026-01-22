// Custom error class for application-specific errors
// Extends built-in Error to add HTTP status codes and operational flag
class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(statusCode: number, message: string, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Maintains proper stack trace for where error was thrown
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;

// Common error factory functions for cleaner code
export const notFound = (resource = 'Resource') => new AppError(404, `${resource} not found`);

export const unauthorized = (message = 'Unauthorized access') => new AppError(401, message);

export const forbidden = (message = 'Access denied') => new AppError(403, message);

export const badRequest = (message: string) => new AppError(400, message);

export const conflict = (message: string) => new AppError(409, message);
