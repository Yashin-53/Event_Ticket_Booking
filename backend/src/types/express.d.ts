import { HydratedDocument } from 'mongoose';
import { UserFields } from '../models/types';

declare global {
  namespace Express {
    interface Request {
      user: HydratedDocument<UserFields>;
    }
  }
}

export {};
