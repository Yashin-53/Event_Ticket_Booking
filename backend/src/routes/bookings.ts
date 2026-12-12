import express from 'express';
import { authenticate } from '../middleware/auth';
import asyncHandler = require('../utils/asyncHandler');
import bookingService = require('../services/bookingService');

const router = express.Router();

router.use(authenticate);

router.get('/me', asyncHandler(async (req, res) => res.json(await bookingService.listForUser(req.user))));

router.post('/:id/cancel', asyncHandler(async (req, res) =>
  res.json(await bookingService.cancel(req.user, req.params.id as string))
));

export = router;
