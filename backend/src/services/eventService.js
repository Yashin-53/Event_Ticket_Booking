const Event = require('../models/Event');
const HttpError = require('../utils/HttpError');
const bookingService = require('./bookingService');

const EDITABLE = ['code', 'name', 'venue', 'category', 'date', 'price'];

const parseDate = (value) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new HttpError(400, 'Date is invalid');
  return date;
};

const parsePositiveInt = (value, label) => {
  if (!Number.isInteger(value) || value < 1) throw new HttpError(400, `${label} must be a whole number of at least 1`);
  return value;
};

const parseNumber = (value, label) => {
  const num = Number(value);
  if (value === '' || Number.isNaN(num)) throw new HttpError(400, `${label} must be a number`);
  return num;
};

const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const assertCodeFree = async (code, ignoreId) => {
  const clash = await Event.findOne({ code: String(code).trim().toUpperCase(), _id: { $ne: ignoreId } });
  if (clash) throw new HttpError(409, 'Event code already exists');
};

const saveEvent = async (event) => {
  try {
    return await event.save();
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'Event code already exists');
    throw err;
  }
};

const findOrFail = async (id) => {
  const event = await Event.findById(id);
  if (!event) throw new HttpError(404, 'Event not found');
  return event;
};

const create = async ({ seats, ...fields }) => {
  const date = parseDate(fields.date);
  if (date <= new Date()) throw new HttpError(400, 'Event date must be in the future');
  parsePositiveInt(seats, 'Seats');
  if (fields.code) await assertCodeFree(fields.code);
  return saveEvent(new Event({ ...fields, date, seatsAvailable: seats, totalSeats: seats }));
};

const listUpcoming = () => Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });

const search = ({ q, name, venue, category, from, to, minPrice, maxPrice }) => {
  const now = new Date();
  const filter = { date: { $gt: now } };

  if (q) filter.$or = [{ name: new RegExp(escapeRegex(q), 'i') }, { venue: new RegExp(escapeRegex(q), 'i') }];
  if (name) filter.name = new RegExp(escapeRegex(name), 'i');
  if (venue) filter.venue = new RegExp(escapeRegex(venue), 'i');
  if (category) filter.category = category;
  if (from) filter.date = { $gt: new Date(Math.max(parseDate(from), now)) };
  if (to) filter.date = { ...filter.date, $lte: parseDate(to) };

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = parseNumber(minPrice, 'minPrice');
    if (maxPrice !== undefined) filter.price.$lte = parseNumber(maxPrice, 'maxPrice');
  }
  return Event.find(filter).sort({ date: 1 });
};

const update = async (id, body) => {
  const event = await findOrFail(id);
  if (body.code) await assertCodeFree(body.code, event._id);
  EDITABLE.forEach((key) => {
    if (body[key] !== undefined) event[key] = key === 'date' ? parseDate(body[key]) : body[key];
  });
  return saveEvent(event);
};

const remove = async (id) => {
  const event = await findOrFail(id);
  await bookingService.cancelAllForEvent(event._id);
  await event.deleteOne();
};

const addSeats = async (id, seats) => {
  parsePositiveInt(seats, 'Seats');
  const event = await Event.findByIdAndUpdate(id, { $inc: { seatsAvailable: seats, totalSeats: seats } }, { new: true });
  if (!event) throw new HttpError(404, 'Event not found');
  return event;
};

module.exports = { create, listUpcoming, search, update, remove, addSeats };
