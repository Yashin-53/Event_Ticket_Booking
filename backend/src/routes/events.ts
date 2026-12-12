import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth';
import asyncHandler = require('../utils/asyncHandler');
import eventService = require('../services/eventService');
import bookingService = require('../services/bookingService');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(async (_req, res) => res.json(await eventService.listUpcoming())));

router.get('/search', asyncHandler(async (req, res) =>
  res.json(await eventService.search(req.query as Parameters<typeof eventService.search>[0]))
));

router.post('/', requireAdmin, asyncHandler(async (req, res) =>
  res.status(201).json(await eventService.create(req.body))
));

router.put('/:id', requireAdmin, asyncHandler(async (req, res) =>
  res.json(await eventService.update(req.params.id as string, req.body))
));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  await eventService.remove(req.params.id as string);
  res.json({ message: 'Event deleted' });
}));

router.post('/:id/book', asyncHandler(async (req, res) => {
  res.status(201).json(await bookingService.book(req.user, req.params.id as string, req.body.tickets));
}));

router.post('/:id/add-seats', requireAdmin, asyncHandler(async (req, res) => {
  res.json(await eventService.addSeats(req.params.id as string, req.body.seats));
}));

export = router;
