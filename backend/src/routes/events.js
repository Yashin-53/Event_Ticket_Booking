const router = require('express').Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const eventService = require('../services/eventService');
const bookingService = require('../services/bookingService');

router.use(authenticate);

router.get('/', asyncHandler(async (req, res) => res.json(await eventService.listUpcoming())));

router.get('/search', asyncHandler(async (req, res) => res.json(await eventService.search(req.query))));

router.post('/', requireAdmin, asyncHandler(async (req, res) => res.status(201).json(await eventService.create(req.body))));

router.put('/:id', requireAdmin, asyncHandler(async (req, res) => res.json(await eventService.update(req.params.id, req.body))));

router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  await eventService.remove(req.params.id);
  res.json({ message: 'Event deleted' });
}));

router.post('/:id/book', asyncHandler(async (req, res) => {
  res.status(201).json(await bookingService.book(req.user, req.params.id, req.body.tickets));
}));

router.post('/:id/add-seats', requireAdmin, asyncHandler(async (req, res) => {
  res.json(await eventService.addSeats(req.params.id, req.body.seats));
}));

module.exports = router;
