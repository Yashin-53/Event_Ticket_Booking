import { HydratedDocument, Types } from 'mongoose';
import Booking = require('../models/Booking');
import Event = require('../models/Event');
import { EventFields, UserFields } from '../models/types';
import HttpError = require('../utils/HttpError');
import { requirePositiveInt } from '../utils/validators';

type UserDocument = HydratedDocument<UserFields>;
type PopulatedEvent = Pick<EventFields, 'name' | 'venue' | 'category' | 'date' | 'code'> & { _id: Types.ObjectId };

const round2 = (n: number) => Math.round(n * 100) / 100;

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

const listForUser = async (user: UserDocument) => {
  const bookings = await Booking.find({ user: user._id })
    .sort({ createdAt: -1, _id: -1 })
    .populate<{ event: PopulatedEvent | null }>('event', 'name venue category date code');

  return bookings.map((b) => {
    const { eventSnapshot, ...data } = b.toObject();
    return { ...data, event: b.event ? data.event : { ...eventSnapshot, deleted: true } };
  });
};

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

const cancelAllForEvent = (eventId: Types.ObjectId) =>
  Booking.updateMany({ event: eventId, status: 'confirmed' }, { status: 'cancelled', cancelledAt: new Date() });

export = { book, listForUser, cancel, cancelAllForEvent };
