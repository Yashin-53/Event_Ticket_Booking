import { HydratedDocument, QueryFilter, Types } from 'mongoose';
import Event = require('../models/Event');
import { EventFields, EventCategory } from '../models/types';
import HttpError = require('../utils/HttpError');
import { requirePositiveInt } from '../utils/validators';
import bookingService = require('./bookingService');

interface CreateEventInput {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  date: string;
  price: number;
  seats: number;
}

interface EventSearchInput {
  q?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}

interface UpdateEventInput {
  code?: string;
  name?: string;
  venue?: string;
  category?: EventCategory;
  date?: string;
  price?: number;
}

const EDITABLE: (keyof UpdateEventInput)[] = ['code', 'name', 'venue', 'category', 'date', 'price'];

const parseDate = (value: string) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw new HttpError(400, 'Date is invalid');
  return date;
};

const parseNumber = (value: string, label: string) => {
  const num = Number(value);
  if (value === '' || Number.isNaN(num)) throw new HttpError(400, `${label} must be a number`);
  return num;
};

const escapeRegex = (text: string) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const assertCodeFree = async (code: string, ignoreId?: Types.ObjectId) => {
  const clash = await Event.findOne({ code: String(code).trim().toUpperCase(), _id: { $ne: ignoreId } });
  if (clash) throw new HttpError(409, 'Event code already exists');
};

const saveEvent = async (event: HydratedDocument<EventFields>) => {
  try {
    return await event.save();
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'code' in err && err.code === 11000) {
      throw new HttpError(409, 'Event code already exists');
    }
    throw err;
  }
};

const findOrFail = async (id: string) => {
  const event = await Event.findById(id);
  if (!event) throw new HttpError(404, 'Event not found');
  return event;
};

/**
 * Creates a future event with a positive seat count and an unused event code.
 * @throws {HttpError} 400 for an invalid or non-future date or invalid seats; 409 if the event code is taken.
 */
const create = async ({ seats, ...fields }: CreateEventInput) => {
  const date = parseDate(fields.date);
  if (date <= new Date()) throw new HttpError(400, 'Event date must be in the future');
  requirePositiveInt(seats, 'Seats');
  if (fields.code) await assertCodeFree(fields.code);
  return saveEvent(new Event({ ...fields, date, seatsAvailable: seats, totalSeats: seats }));
};

/**
 * Lists future events in ascending date order.
 * @throws {HttpError} None; this query applies no business-rule validation.
 */
const listUpcoming = () => Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });

/**
 * Searches future events using the supplied text, category, date, and price filters.
 * @throws {HttpError} 400 when a supplied date or price bound is invalid.
 */
const search = ({ q, name, venue, category, from, to, minPrice, maxPrice }: EventSearchInput) => {
  const now = new Date();
  const dateFilter: { $gt: Date; $lte?: Date } = { $gt: now };
  const filter: QueryFilter<EventFields> = { date: dateFilter };

  if (q) filter.$or = [{ name: new RegExp(escapeRegex(q), 'i') }, { venue: new RegExp(escapeRegex(q), 'i') }];
  if (name) filter.name = new RegExp(escapeRegex(name), 'i');
  if (venue) filter.venue = new RegExp(escapeRegex(venue), 'i');
  if (category) filter.category = category;
  if (from) dateFilter.$gt = new Date(Math.max(parseDate(from).getTime(), now.getTime()));
  if (to) dateFilter.$lte = parseDate(to);

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = parseNumber(minPrice, 'minPrice');
    if (maxPrice !== undefined) filter.price.$lte = parseNumber(maxPrice, 'maxPrice');
  }
  return Event.find(filter).sort({ date: 1 });
};

/**
 * Updates editable event fields while preserving the seat-count invariant.
 * @throws {HttpError} 404 if the event does not exist; 400 for an invalid date; 409 if its new code is taken.
 */
const update = async (id: string, body: UpdateEventInput) => {
  const event = await findOrFail(id);
  if (body.code) await assertCodeFree(body.code, event._id);
  EDITABLE.forEach((key) => {
    if (body[key] !== undefined) event.set(key, key === 'date' ? parseDate(body.date!) : body[key]);
  });
  return saveEvent(event);
};

/**
 * Cancels confirmed bookings and removes the event.
 * @throws {HttpError} 404 if the event does not exist.
 */
const remove = async (id: string) => {
  const event = await findOrFail(id);
  await bookingService.cancelAllForEvent(event._id);
  await event.deleteOne();
};

/**
 * Adds a positive number of seats to both available and total event capacity.
 * @throws {HttpError} 400 when seats is not a positive integer; 404 if the event does not exist.
 */
const addSeats = async (id: string, seats: number) => {
  requirePositiveInt(seats, 'Seats');
  const event = await Event.findByIdAndUpdate(id, { $inc: { seatsAvailable: seats, totalSeats: seats } }, { returnDocument: 'after' });
  if (!event) throw new HttpError(404, 'Event not found');
  return event;
};

export = { create, listUpcoming, search, update, remove, addSeats };
