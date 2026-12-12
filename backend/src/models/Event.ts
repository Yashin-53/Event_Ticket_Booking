import mongoose, { Schema } from 'mongoose';
import { EventFields } from './types';

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

const eventSchema = new Schema<EventFields>(
  {
    code: { type: String, required: [true, 'Event code is required'], unique: true, uppercase: true, trim: true },
    name: { type: String, required: [true, 'Name is required'], trim: true },
    venue: { type: String, required: [true, 'Venue is required'], trim: true },
    category: { type: String, required: [true, 'Category is required'], enum: { values: CATEGORIES, message: 'Category must be one of: ' + CATEGORIES.join(', ') } },
    date: { type: Date, required: [true, 'Date is required'] },
    price: { type: Number, required: [true, 'Price is required'], min: [0, 'Price cannot be negative'] },
    seatsAvailable: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 1 },
  },
  { timestamps: true, versionKey: false }
);

eventSchema.index({ date: 1 });

const Event = Object.assign(mongoose.model<EventFields>('Event', eventSchema), { CATEGORIES });

export = Event;
