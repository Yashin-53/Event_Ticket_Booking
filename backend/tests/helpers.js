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

module.exports = { setupDb, tokenFor, futureDate, pastDate, eventPayload };
