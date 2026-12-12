import { Types } from 'mongoose';

export type UserRole = 'user' | 'admin';
export type EventCategory = 'concert' | 'conference' | 'sports' | 'theatre';
export type BookingStatus = 'confirmed' | 'cancelled';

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
