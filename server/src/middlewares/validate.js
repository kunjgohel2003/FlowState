import { AppError } from '../utils/AppError.js';

/**
 * Validates req.body, req.query, or req.params against a Zod schema.
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return next(new AppError('Validation failed', 400, details));
  }
  req[source] = result.data;
  next();
};
