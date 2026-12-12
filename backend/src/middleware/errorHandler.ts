import { ErrorRequestHandler, RequestHandler } from 'express';

interface ApiError extends Error {
  status?: number;
  code?: number;
  errors: Record<string, { message: string }>;
}

const notFound: RequestHandler = (_req, res) => res.status(404).json({ error: 'Route not found' });

const errorHandler: ErrorRequestHandler = (err: ApiError, _req, res, _next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ error: message });
  }
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ error: 'Duplicate value: already exists' });
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' });
};

export { notFound, errorHandler };
