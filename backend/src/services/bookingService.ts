import { HydratedDocument, Types } from 'mongoose';
import Booking = require('../models/Booking');
import Event = require('../models/Event');
import { EventFields, UserFields } from '../models/types';
import HttpError = require('../utils/HttpError');
import { requirePositiveInt } from '../utils/validators';

type UserDocument = HydratedDocument<UserFields>;
type PopulatedEvent = Pick<EventFields, 'name' | 'venue' | 'category' | 'date' | 'code'> & { _id: Types.ObjectId };

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Books available seats without overselling and snapshots the event details.
 * @throws {HttpError} 400 for invalid tickets, a started or sold-out event, or insufficient seats; 404 if the event does not exist.
 */
const book = async (user: UserDocument, eventId: string, tickets: number) => {
  requirePositiveInt(tickets, 'Tickets');

  const event = await Event.findById(eventId);
  if (!event) throw new HttpError(404, 'Event not found');
  if (event.date <= new Date()) throw new HttpError(400, 'Event has already started');
  if (event.seatsAvailable === 0) throw new HttpError(400, 'Event is sold out');
  if (tickets > event.seatsAvailable) throw new HttpError(400, `Only ${event.seatsAvailable} seats available`);

  // Conditional update keeps seat counts correct when bookings race.
  const reserved = await Event.findOneAndUpdate(
    { _id: event._id, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { returnDocument: 'after' }
  );
  if (!reserved) throw new HttpError(400, 'Not enough seats available');

  try {
    return await Booking.create({
      user: user._id,
      event: event._id,
      tickets,
      totalPrice: round2(event.price * tickets),
      eventSnapshot: { name: event.name, venue: event.venue, category: event.category, date: event.date },
    });
  } catch (err) {
    await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
    throw err;
  }
};

/**
 * Lists only the given user's bookings, newest first, including deleted-event snapshots.
 * @throws {HttpError} None; this query applies no business-rule validation.
 */
const listForUser = async (user: UserDocument) => {
  const bookings = await Booking.find({ user: user._id })
    .sort({ createdAt: -1, _id: -1 })
    .populate<{ event: PopulatedEvent | null }>('event', 'name venue category date code');

  return bookings.map((b) => {
    const { eventSnapshot, ...data } = b.toObject();
    return { ...data, event: b.event ? data.event : { ...eventSnapshot, deleted: true } };
  });
};

/**
 * Cancels one of the user's bookings and returns its seats if the event has not started.
 * @throws {HttpError} 400 if the event has started; 403 if the booking belongs to another user; 404 if the booking is missing; 409 if it is already cancelled.
 */
const cancel = async (user: UserDocument, bookingId: string) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (String(booking.user) !== String(user._id)) throw new HttpError(403, 'You can only cancel your own bookings');
  if (booking.status === 'cancelled') throw new HttpError(409, 'Booking is already cancelled');

  const event = await Event.findById(booking.event);
  if (event && event.date <= new Date()) throw new HttpError(400, 'Event has already started, booking cannot be cancelled');

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { status: 'cancelled', cancelledAt: new Date() },
    { returnDocument: 'after' }
  );
  if (!cancelled) throw new HttpError(409, 'Booking is already cancelled');

  if (event) await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: booking.tickets } });
  return cancelled;
};

/**
 * Marks all confirmed bookings for an event as cancelled.
 * @throws {HttpError} None; this bulk update applies no business-rule validation.
 */
const cancelAllForEvent = (eventId: Types.ObjectId) =>
  Booking.updateMany({ event: eventId, status: 'confirmed' }, { status: 'cancelled', cancelledAt: new Date() });

export = { book, listForUser, cancel, cancelAllForEvent };
