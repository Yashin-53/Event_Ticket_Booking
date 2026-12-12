import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB = require('./config/db');
import User = require('./models/User');
import Event = require('./models/Event');
import Booking = require('./models/Booking');
import { EventCategory } from './models/types';

dotenv.config();

interface SeedEvent {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  date: Date;
  price: number;
  seats: number;
}

const day = 86400000;
const at = (days: number, hour: number) => {
  const d = new Date(Date.now() + days * day);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const events: SeedEvent[] = [
  { code: 'CON-001', name: 'Neon Nights Live', venue: 'Skyline Arena, Mumbai', category: 'concert', date: at(6, 19), price: 1499, seats: 250 },
  { code: 'CON-002', name: 'Acoustic Sunsets', venue: 'Lakeside Amphitheatre, Udaipur', category: 'concert', date: at(21, 18), price: 899, seats: 120 },
  { code: 'CNF-001', name: 'DevSummit 2027', venue: 'Bangalore Expo Centre', category: 'conference', date: at(14, 9), price: 2999, seats: 400 },
  { code: 'CNF-002', name: 'AI & Cloud Connect', venue: 'Hyderabad Tech Park', category: 'conference', date: at(35, 10), price: 1999, seats: 180 },
  { code: 'SPT-001', name: 'City Derby: Kanpur vs Lucknow', venue: 'Green Park Stadium, Kanpur', category: 'sports', date: at(9, 16), price: 599, seats: 500 },
  { code: 'SPT-002', name: 'Marathon Night Run', venue: 'Marine Drive, Mumbai', category: 'sports', date: at(28, 5), price: 349, seats: 300 },
  { code: 'THR-001', name: 'Hamlet Reimagined', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', date: at(4, 20), price: 750, seats: 80 },
  { code: 'THR-002', name: 'The Comedy Circus', venue: 'Kamani Auditorium, Delhi', category: 'theatre', date: at(17, 19), price: 650, seats: 150 },
];

const run = async () => {
  await connectDB();
  await Promise.all([User.deleteMany({}), Event.deleteMany({}), Booking.deleteMany({})]);

  const { ADMIN_EMAIL = 'admin@tickets.com', ADMIN_PASSWORD = 'Admin@123' } = process.env;
  await User.create({ name: 'Admin', email: ADMIN_EMAIL, password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' });
  await Event.insertMany(events.map(({ seats, ...e }) => ({ ...e, seatsAvailable: seats, totalSeats: seats })));

  console.log(`Seeded ${events.length} events. Admin login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  process.exit(0);
};

run().catch((err: Error) => {
  console.error(err);
  process.exit(1);
});
