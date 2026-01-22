import { Response } from 'express';

interface IResponseData<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Standardized response format for all API responses
const sendResponse = <T>(res: Response, data: IResponseData<T>): void => {
  const responseBody: any = {
    success: data.success,
    message: data.message,
  };

  // Only include data field if it exists
  if (data.data !== undefined) {
    responseBody.data = data.data;
  }

  // Include pagination meta if provided
  if (data.meta) {
    responseBody.meta = data.meta;
  }

  res.status(data.statusCode).json(responseBody);
};

export default sendResponse;
