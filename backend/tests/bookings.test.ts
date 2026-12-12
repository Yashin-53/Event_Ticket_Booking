import request from 'supertest';
import { Types } from 'mongoose';
import app = require('../src/app');
import Event = require('../src/models/Event');
import { setupDb, tokenFor, makeUser, makeEvent, pastDate, futureDate } from './helpers';
import { UserFields } from '../src/models/types';
import { HydratedDocument } from 'mongoose';

setupDb();

let user: HydratedDocument<UserFields>;
let token: string;
let adminToken: string;
const as = (value: string) => ({ Authorization: `Bearer ${value}` });
const book = (eventId: Types.ObjectId | string, body: Record<string, unknown>, value = token) =>
  request(app).post(`/api/events/${eventId}/book`).set(as(value)).send(body);
const seatsOf = async (id: Types.ObjectId | string): Promise<number> => {
  const event = await Event.findById(id);
  if (!event) throw new Error('Expected event to exist');
  return event.seatsAvailable;
};

beforeEach(async () => {
  user = await makeUser();
  token = tokenFor(user);
  adminToken = tokenFor(await makeUser({ role: 'admin' }));
});

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores the booking record and reduces seats', async () => {
    const event = await makeEvent({ price: 500, seats: 10 });
    const res = await book(event._id, { tickets: 3 });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ tickets: 3, totalPrice: 1500, status: 'confirmed', user: String(user._id), event: String(event._id) });
    expect(res.body.createdAt).toBeDefined();
    expect(await seatsOf(event._id)).toBe(7);
  });

  it('keeps the booked price even if the ticket price changes later', async () => {
    const event = await makeEvent({ price: 500 });
    const { body } = await book(event._id, { tickets: 2 });
    await request(app).put(`/api/events/${event._id}`).set(as(adminToken)).send({ price: 999 });
    const mine = await request(app).get('/api/bookings/me').set(as(token));
    expect(mine.body[0]._id).toBe(body._id);
    expect(mine.body[0].totalPrice).toBe(1000);
  });

  it.each([[0], [-1], [1.5], ['2'], [null], [undefined]])('rejects tickets = %p and keeps seats unchanged', async (tickets) => {
    const event = await makeEvent({ seats: 10 });
    const res = await book(event._id, { tickets });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/whole number/i);
    expect(await seatsOf(event._id)).toBe(10);
  });

  it('rejects more tickets than seats available', async () => {
    const event = await makeEvent({ seats: 2 });
    const res = await book(event._id, { tickets: 3 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/seats available/i);
    expect(await seatsOf(event._id)).toBe(2);
  });

  it('allows booking the last seats and then reports sold out', async () => {
    const event = await makeEvent({ seats: 2 });
    expect((await book(event._id, { tickets: 2 })).status).toBe(201);
    expect(await seatsOf(event._id)).toBe(0);
    const res = await book(event._id, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/sold out/i);
  });

  it('rejects events that have already started', async () => {
    const event = await makeEvent({ date: pastDate() });
    const res = await book(event._id, { tickets: 1 });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already (started|passed)/i);
    expect(await seatsOf(event._id)).toBe(100);
  });

  it('404s for an unknown event and 401s without a token', async () => {
    expect((await book('64b000000000000000000000', { tickets: 1 })).status).toBe(404);
    const event = await makeEvent();
    expect((await request(app).post(`/api/events/${event._id}/book`).send({ tickets: 1 })).status).toBe(401);
  });

  it('never oversells when two users race for the last seat', async () => {
    const event = await makeEvent({ seats: 1 });
    const other = tokenFor(await makeUser());
    const results = await Promise.all([book(event._id, { tickets: 1 }), book(event._id, { tickets: 1 }, other)]);
    expect(results.map((result) => result.status).sort()).toEqual([201, 400]);
    expect(await seatsOf(event._id)).toBe(0);
  });
});

describe('GET /api/bookings/me', () => {
  it('returns only the logged-in user\'s bookings, newest first, with event details', async () => {
    const first = await makeEvent({ code: 'E1', name: 'First' });
    const second = await makeEvent({ code: 'E2', name: 'Second' });
    await book(first._id, { tickets: 1 });
    await book(second._id, { tickets: 2 });
    await book(first._id, { tickets: 1 }, tokenFor(await makeUser()));

    const res = await request(app).get('/api/bookings/me').set(as(token));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].event.name).toBe('Second');
    expect(res.body[1].event.name).toBe('First');
  });

  it('requires authentication', async () => {
    expect((await request(app).get('/api/bookings/me')).status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (id: Types.ObjectId | string, value = token) =>
    request(app).post(`/api/bookings/${id}/cancel`).set(as(value));

  it('cancels a booking and returns the tickets to the event', async () => {
    const event = await makeEvent({ seats: 10 });
    const { body } = await book(event._id, { tickets: 4 });
    const res = await cancel(body._id);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect(await seatsOf(event._id)).toBe(10);
  });

  it('cannot cancel the same booking twice', async () => {
    const event = await makeEvent({ seats: 10 });
    const { body } = await book(event._id, { tickets: 4 });
    await cancel(body._id);
    const res = await cancel(body._id);
    expect(res.status).toBe(409);
    expect(await seatsOf(event._id)).toBe(10);
  });

  it('only lets the owner cancel, even for admins', async () => {
    const event = await makeEvent({ seats: 10 });
    const { body } = await book(event._id, { tickets: 2 });
    expect((await cancel(body._id, tokenFor(await makeUser()))).status).toBe(403);
    expect((await cancel(body._id, adminToken)).status).toBe(403);
    expect(await seatsOf(event._id)).toBe(8);
  });

  it('cannot cancel once the event has started', async () => {
    const event = await makeEvent({ seats: 10 });
    const { body } = await book(event._id, { tickets: 2 });
    await Event.updateOne({ _id: event._id }, { date: new Date(pastDate()) });
    const res = await cancel(body._id);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/started/i);
    expect(await seatsOf(event._id)).toBe(8);
  });

  it('404s for an unknown booking', async () => {
    expect((await cancel('64b000000000000000000000')).status).toBe(404);
  });
});

describe('deleting an event', () => {
  it('cancels its confirmed bookings and keeps them visible to the user', async () => {
    const event = await makeEvent({ name: 'Doomed Gig', date: futureDate(5) });
    await book(event._id, { tickets: 2 });
    await request(app).delete(`/api/events/${event._id}`).set(as(adminToken));

    const res = await request(app).get('/api/bookings/me').set(as(token));
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ status: 'cancelled' });
    expect(res.body[0].event.name).toBe('Doomed Gig');
  });
});
