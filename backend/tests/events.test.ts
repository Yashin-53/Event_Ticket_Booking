import request from 'supertest';
import app = require('../src/app');
import { setupDb, tokenFor, makeUser, makeEvent, eventPayload, futureDate, pastDate } from './helpers';

setupDb();

let adminToken: string;
let userToken: string;
const as = (token: string) => ({ Authorization: `Bearer ${token}` });

beforeEach(async () => {
  adminToken = tokenFor(await makeUser({ role: 'admin' }));
  userToken = tokenFor(await makeUser());
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const res = await request(app).post('/api/events').set(as(adminToken)).send(eventPayload());
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ code: 'EVT-001', name: 'Rock Night', seatsAvailable: 100, price: 500 });
  });

  it('forbids normal users', async () => {
    const res = await request(app).post('/api/events').set(as(userToken)).send(eventPayload());
    expect(res.status).toBe(403);
  });

  it('rejects a duplicate event code with a clear error', async () => {
    await makeEvent({ code: 'EVT-001' });
    const res = await request(app).post('/api/events').set(as(adminToken)).send(eventPayload({ code: 'evt-001' }));
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/event code/i);
  });

  it.each([
    ['missing name', { name: '' }],
    ['unknown category', { category: 'party' }],
    ['negative price', { price: -5 }],
    ['zero seats', { seats: 0 }],
    ['fractional seats', { seats: 2.5 }],
    ['past date', { date: pastDate() }],
    ['invalid date', { date: 'not-a-date' }],
  ])('rejects %s', async (_label, override) => {
    const res = await request(app).post('/api/events').set(as(adminToken)).send(eventPayload(override));
    expect(res.status).toBe(400);
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await makeEvent({ code: 'LATE', date: futureDate(10) });
    await makeEvent({ code: 'SOON', date: futureDate(2) });
    await makeEvent({ code: 'OLD', date: pastDate(3) });
    const res = await request(app).get('/api/events').set(as(userToken));
    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATE']);
  });
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await makeEvent({ code: 'A', name: 'Rock Night', venue: 'Arena One', category: 'concert', price: 500, date: futureDate(3) });
    await makeEvent({ code: 'B', name: 'Tech Summit', venue: 'Expo Hall', category: 'conference', price: 2000, date: futureDate(10) });
    await makeEvent({ code: 'C', name: 'Derby Day', venue: 'Arena One', category: 'sports', price: 800, date: futureDate(20) });
  });

  const search = (query: Record<string, string>) => request(app).get('/api/events/search').query(query).set(as(userToken));
  const codes = (res: { body: { code: string }[] }) => res.body.map((e) => e.code).sort();

  it('matches name case-insensitively', async () => {
    expect(codes(await search({ name: 'tech' }))).toEqual(['B']);
  });
  it('matches venue', async () => {
    expect(codes(await search({ venue: 'arena' }))).toEqual(['A', 'C']);
  });
  it('filters by category', async () => {
    expect(codes(await search({ category: 'sports' }))).toEqual(['C']);
  });
  it('filters by price range', async () => {
    expect(codes(await search({ minPrice: '600', maxPrice: '1000' }))).toEqual(['C']);
  });
  it('filters by date range', async () => {
    const res = await search({ from: futureDate(5), to: futureDate(15) });
    expect(codes(res)).toEqual(['B']);
  });
  it('combines filters', async () => {
    expect(codes(await search({ venue: 'arena', maxPrice: '600' }))).toEqual(['A']);
  });
  it('rejects an invalid price', async () => {
    expect((await search({ minPrice: 'abc' })).status).toBe(400);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update an event', async () => {
    const event = await makeEvent();
    const res = await request(app).put(`/api/events/${event._id}`).set(as(adminToken)).send({ name: 'Renamed', price: 750 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Renamed', price: 750 });
  });

  it('allows keeping its own code but rejects another event\'s code', async () => {
    const first = await makeEvent({ code: 'ONE' });
    await makeEvent({ code: 'TWO' });
    const same = await request(app).put(`/api/events/${first._id}`).set(as(adminToken)).send({ code: 'ONE' });
    expect(same.status).toBe(200);
    const clash = await request(app).put(`/api/events/${first._id}`).set(as(adminToken)).send({ code: 'TWO' });
    expect(clash.status).toBe(409);
  });

  it('forbids normal users and 404s on unknown ids', async () => {
    const event = await makeEvent();
    expect((await request(app).put(`/api/events/${event._id}`).set(as(userToken)).send({ name: 'x' })).status).toBe(403);
    expect((await request(app).put('/api/events/64b000000000000000000000').set(as(adminToken)).send({ name: 'x' })).status).toBe(404);
  });

  it('does not allow editing seats directly', async () => {
    const event = await makeEvent();
    const res = await request(app).put(`/api/events/${event._id}`).set(as(adminToken)).send({ seatsAvailable: 999 });
    expect(res.body.seatsAvailable).toBe(100);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const event = await makeEvent();
    const res = await request(app).delete(`/api/events/${event._id}`).set(as(adminToken));
    expect(res.status).toBe(200);
    expect((await request(app).get('/api/events').set(as(userToken))).body).toHaveLength(0);
  });

  it('forbids normal users and 404s on unknown ids', async () => {
    const event = await makeEvent();
    expect((await request(app).delete(`/api/events/${event._id}`).set(as(userToken))).status).toBe(403);
    expect((await request(app).delete('/api/events/64b000000000000000000000').set(as(adminToken))).status).toBe(404);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  it('adds seats for an admin', async () => {
    const event = await makeEvent({ seats: 10 });
    const res = await request(app).post(`/api/events/${event._id}/add-seats`).set(as(adminToken)).send({ seats: 50 });
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ seatsAvailable: 60, totalSeats: 60 });
  });

  it('forbids normal users', async () => {
    const event = await makeEvent();
    const res = await request(app).post(`/api/events/${event._id}/add-seats`).set(as(userToken)).send({ seats: 5 });
    expect(res.status).toBe(403);
  });

  it.each([[0], [-3], [1.5], ['ten']])('rejects seats = %p', async (seats) => {
    const event = await makeEvent();
    const res = await request(app).post(`/api/events/${event._id}/add-seats`).set(as(adminToken)).send({ seats });
    expect(res.status).toBe(400);
  });
});
