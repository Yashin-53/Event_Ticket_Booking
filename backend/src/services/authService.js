const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const register = async ({ name, email, password }) => {
  if (!password || password.length < 6) throw new HttpError(400, 'Password must be at least 6 characters');
  if (await User.findOne({ email: String(email).toLowerCase() })) {
    throw new HttpError(409, 'Email already registered');
  }
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  return { token: signToken(user), user };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email: String(email || '').toLowerCase() });
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  return { token: signToken(user), user };
};

module.exports = { register, login };
