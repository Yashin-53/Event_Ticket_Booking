import bcrypt from 'bcryptjs';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { HydratedDocument } from 'mongoose';
import User = require('../models/User');
import { UserFields } from '../models/types';
import HttpError = require('../utils/HttpError');

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

const signToken = (user: HydratedDocument<UserFields>): string =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '7d' });

const register = async ({ name, email, password }: RegisterInput) => {
  if (!password || password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');
  if (await User.findOne({ email: String(email).toLowerCase() })) {
    throw new HttpError(409, 'Email already registered');
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  return { token: signToken(user), user };
};

const login = async ({ email, password }: LoginInput) => {
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  return { token: signToken(user), user };
};

const authenticate = async (token: string | null): Promise<HydratedDocument<UserFields>> => {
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
  return user;
};

const assertAdmin = (user: HydratedDocument<UserFields>): void => {
  if (user.role !== 'admin') throw new HttpError(403, 'Admin access required');
};

export = { register, login, authenticate, assertAdmin };
