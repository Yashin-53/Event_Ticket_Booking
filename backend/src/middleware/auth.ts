import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import User = require('../models/User');
import HttpError = require('../utils/HttpError');

const authenticate = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new HttpError(401, 'Authentication required');

    let payload: JwtPayload;
    try {
      const verified = jwt.verify(token, process.env.JWT_SECRET!);
      payload = typeof verified === 'string' ? {} : verified;
    } catch {
      throw new HttpError(401, 'Invalid or expired token');
    }
    const user = await User.findById(payload.id);
    if (!user) throw new HttpError(401, 'User no longer exists');
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

const requireAdmin = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.user.role === 'admin') next();
  else next(new HttpError(403, 'Admin access required'));
};

export { authenticate, requireAdmin };
