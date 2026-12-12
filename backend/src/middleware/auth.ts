import { NextFunction, Request, Response } from 'express';
import asyncHandler = require('../utils/asyncHandler');
import authService = require('../services/authService');

const authenticate = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  req.user = await authService.authenticate(token);
  next();
});

const requireAdmin = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  authService.assertAdmin(req.user);
  next();
});

export { authenticate, requireAdmin };
