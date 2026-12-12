import HttpError = require('./HttpError');

const requirePositiveInt = (value: number, label: string): number => {
  if (!Number.isInteger(value) || value < 1) {
    throw new HttpError(400, `${label} must be a whole number of at least 1`);
  }
  return value;
};

export { requirePositiveInt };
