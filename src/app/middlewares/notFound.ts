import { Request, Response } from 'express';

// Handles requests to undefined routes
const notFound = (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
};

export default notFound;
