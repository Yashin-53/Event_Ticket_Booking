import mongoose, { Schema } from 'mongoose';
import { BOOKING_STATUSES, BookingFields } from './types';

const bookingSchema = new Schema<BookingFields>(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    tickets: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: BOOKING_STATUSES, default: 'confirmed' },
    cancelledAt: Date,
    // Keep booking details readable if the event is deleted.
    eventSnapshot: {
      name: String,
      venue: String,
      category: String,
      date: Date,
    },
  },
  { timestamps: true, versionKey: false }
);

const Booking = mongoose.model<BookingFields>('Booking', bookingSchema);

export = Booking;
