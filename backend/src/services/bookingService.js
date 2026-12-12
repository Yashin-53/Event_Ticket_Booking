const Booking = require('../models/Booking');
const Event = require('../models/Event');
const HttpError = require('../utils/HttpError');

const round2 = (n) => Math.round(n * 100) / 100;

const book = async (user, eventId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new HttpError(400, 'Tickets must be a whole number of at least 1');
  }

  const event = await Event.findById(eventId);
  if (!event) throw new HttpError(404, 'Event not found');
  if (event.date <= new Date()) throw new HttpError(400, 'Event has already started');
  if (event.seatsAvailable === 0) throw new HttpError(400, 'Event is sold out');
  if (tickets > event.seatsAvailable) throw new HttpError(400, `Only ${event.seatsAvailable} seats available`);

  // Conditional update keeps seat count correct when several users book at once
  const reserved = await Event.findOneAndUpdate(
    { _id: event._id, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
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

const listForUser = async (user) => {
  const bookings = await Booking.find({ user: user._id })
    .sort({ createdAt: -1, _id: -1 })
    .populate('event', 'name venue category date code');

  return bookings.map((b) => {
    const { eventSnapshot, ...data } = b.toObject();
    return { ...data, event: b.event ? data.event : { ...eventSnapshot, deleted: true } };
  });
};

const cancel = async (user, bookingId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new HttpError(404, 'Booking not found');
  if (String(booking.user) !== String(user._id)) throw new HttpError(403, 'You can only cancel your own bookings');
  if (booking.status === 'cancelled') throw new HttpError(409, 'Booking is already cancelled');

  const event = await Event.findById(booking.event);
  if (event && event.date <= new Date()) throw new HttpError(400, 'Event has already started, booking cannot be cancelled');

  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { status: 'cancelled', cancelledAt: new Date() },
    { new: true }
  );
  if (!cancelled) throw new HttpError(409, 'Booking is already cancelled');

  if (event) await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: booking.tickets } });
  return cancelled;
};

const cancelAllForEvent = (eventId) =>
  Booking.updateMany({ event: eventId, status: 'confirmed' }, { status: 'cancelled', cancelledAt: new Date() });

module.exports = { book, listForUser, cancel, cancelAllForEvent };
