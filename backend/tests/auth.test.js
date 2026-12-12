const request = require('supertest');
const app = require('../src/app');
const { setupDb } = require('./helpers');

setupDb();

const user = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

describe('POST /api/auth/register', () => {
  it('registers a user and returns a token without exposing the password', async () => {
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toMatchObject({ name: 'Asha', email: 'asha@test.com', role: 'user' });
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects a duplicate email', async () => {
    await request(app).post('/api/auth/register').send(user);
    const res = await request(app).post('/api/auth/register').send(user);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it('rejects missing or invalid fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'bad', password: '1' });
    expect(res.status).toBe(400);
  });

  it('ignores a role sent by the client', async () => {
    const res = await request(app).post('/api/auth/register').send({ ...user, role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(() => request(app).post('/api/auth/register').send(user));

  it('logs in with correct credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: user.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: user.email, password: 'nope' });
    expect(res.status).toBe(401);
  });

  it('rejects an unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'x@test.com', password: 'secret123' });
    expect(res.status).toBe(401);
  });
});

describe('auth middleware', () => {
  it('blocks protected routes without a token', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('blocks protected routes with an invalid token', async () => {
    const res = await request(app).get('/api/events').set('Authorization', 'Bearer garbage');
    expect(res.status).toBe(401);
  });
});
