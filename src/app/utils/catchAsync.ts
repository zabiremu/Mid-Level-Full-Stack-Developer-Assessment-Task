import { Request, Response, NextFunction, RequestHandler } from 'express';

// Wraps async route handlers to catch errors and pass to error middleware
// This avoids try-catch blocks in every controller
const catchAsync = (fn: RequestHandler): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default catchAsync;
