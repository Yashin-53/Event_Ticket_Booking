import { Types } from 'mongoose';

export const USER_ROLES = ['user', 'admin'] as const;
export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;

export type UserRole = (typeof USER_ROLES)[number];
export type EventCategory = (typeof EVENT_CATEGORIES)[number];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface UserFields {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface EventFields {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  date: Date;
  price: number;
  seatsAvailable: number;
  totalSeats: number;
}

export interface BookingFields {
  user: Types.ObjectId;
  event: Types.ObjectId;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  cancelledAt?: Date;
  eventSnapshot?: {
    name: string;
    venue: string;
    category: EventCategory;
    date: Date;
  };
}
