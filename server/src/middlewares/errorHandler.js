import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function errorHandler(err, req, res, _next) {
  let error = err;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    error = new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    error = new AppError(`Duplicate value for ${field}`, 409);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    error = new AppError('Validation failed', 400, messages);
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = new AppError('Invalid authentication token', 401);
  }
  if (err.name === 'TokenExpiredError') {
    error = new AppError('Authentication token expired', 401);
  }

  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Internal server error';

  if (env.NODE_ENV !== 'test' && statusCode >= 500) {
    console.error('🔥 Server Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(error.details && { details: error.details }),
    ...(env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}
