const HttpError = require('./HttpError');

const requirePositiveInt = (value, label) => {
  if (!Number.isInteger(value) || value < 1) {
    throw new HttpError(400, `${label} must be a whole number of at least 1`);
  }
  return value;
};

module.exports = { requirePositiveInt };
