const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    tickets: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    cancelledAt: Date,
    // Copy of the event details so a booking still makes sense after the event is deleted
    eventSnapshot: {
      name: String,
      venue: String,
      category: String,
      date: Date,
    },
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Booking', bookingSchema);
