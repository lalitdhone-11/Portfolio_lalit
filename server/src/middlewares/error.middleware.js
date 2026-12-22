import { env } from '../config/env.js';

export function errorMiddleware(err, _req, res, _next) {
  const isJsonSyntaxError =
    err instanceof SyntaxError && err.status === 400 && 'body' in err;
  const isCorsError = err.message === 'Origin not allowed by CORS';

  const statusCode = isJsonSyntaxError
    ? 400
    : isCorsError
      ? 403
      : err.statusCode || 500;

  const isProduction = env.NODE_ENV === 'production';

  const message = isJsonSyntaxError
    ? 'Malformed JSON request body'
    : statusCode >= 500 && isProduction
      ? 'Internal server error'
      : err.message || 'Internal server error';

  const response = {
    success: false,
    message,
  };

  if (err.details) {
    response.errors = err.details;
  }

  if (!isProduction && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
}
