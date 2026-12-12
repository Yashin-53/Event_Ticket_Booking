import cors from 'cors';
import express from 'express';
import authRoutes = require('./routes/auth');
import eventRoutes = require('./routes/events');
import bookingRoutes = require('./routes/bookings');
import { notFound, errorHandler } from './middleware/errorHandler';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

app.use('/api/bookings', bookingRoutes);

app.use(notFound);
app.use(errorHandler);

export = app;
