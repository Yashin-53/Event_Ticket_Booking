import mongoose, { HydratedDocument } from 'mongoose';
import jwt from 'jsonwebtoken';
import connectDB = require('../src/config/db');
import User = require('../src/models/User');
import Event = require('../src/models/Event');
import { EventCategory, UserFields } from '../src/models/types';

interface EventPayload {
  code: string;
  name: string;
  venue: string;
  category: string;
  date: string;
  price: number;
  seats: number;
}

const setupDb = () => {
  beforeAll(() => connectDB());
  beforeEach(async () => {
    await Promise.all(Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})));
  });
  afterAll(() => mongoose.disconnect());
};

const tokenFor = (user: HydratedDocument<UserFields>): string =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET!);

const futureDate = (days = 7): string => new Date(Date.now() + days * 86400000).toISOString();
const pastDate = (days = 1): string => new Date(Date.now() - days * 86400000).toISOString();

const eventPayload = (overrides: Record<string, unknown> = {}) => ({
  code: 'EVT-001',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  date: futureDate(),
  price: 500,
  seats: 100,
  ...overrides,
});

const makeUser = (overrides: Partial<UserFields> = {}) =>
  User.create({
    name: 'Test User',
    email: `u${Date.now()}${Math.random()}@test.com`,
    password: 'hashed',
    ...overrides,
  });

const makeEvent = (overrides: Partial<EventPayload> = {}) => {
  const { seats, date, category, ...rest } = { ...eventPayload(), ...overrides };
  return Event.create({
    ...rest,
    category: category as EventCategory,
    date: new Date(date),
    seatsAvailable: seats,
    totalSeats: seats,
  });
};

export { makeUser, makeEvent, setupDb, tokenFor, futureDate, pastDate, eventPayload };
