const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/bookingService');

router.use(authenticate);

router.get('/me', asyncHandler(async (req, res) => res.json(await bookingService.listForUser(req.user))));

router.post('/:id/cancel', asyncHandler(async (req, res) => res.json(await bookingService.cancel(req.user, req.params.id))));

module.exports = router;
