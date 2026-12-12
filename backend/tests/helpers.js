const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const connectDB = require('../src/config/db');

const setupDb = () => {
  beforeAll(() => connectDB());
  beforeEach(async () => {
    await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
  });
  afterAll(() => mongoose.disconnect());
};

const tokenFor = (user) => jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

const futureDate = (days = 7) => new Date(Date.now() + days * 86400000).toISOString();
const pastDate = (days = 1) => new Date(Date.now() - days * 86400000).toISOString();

const eventPayload = (overrides = {}) => ({
  code: 'EVT-001',
  name: 'Rock Night',
  venue: 'Arena One',
  category: 'concert',
  date: futureDate(),
  price: 500,
  seats: 100,
  ...overrides,
});

const makeUser = (overrides = {}) => {
  const User = require('../src/models/User');
  return User.create({ name: 'Test User', email: `u${Date.now()}${Math.random()}@test.com`, password: 'hashed', ...overrides });
};

const makeEvent = (overrides = {}) => {
  const Event = require('../src/models/Event');
  const { seats, ...rest } = eventPayload(overrides);
  return Event.create({ ...rest, seatsAvailable: seats, totalSeats: seats });
};

module.exports = { makeUser, makeEvent, setupDb, tokenFor, futureDate, pastDate, eventPayload };
