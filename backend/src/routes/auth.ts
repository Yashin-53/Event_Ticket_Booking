import express from 'express';
import asyncHandler = require('../utils/asyncHandler');
import authService = require('../services/authService');

const router = express.Router();

router.post('/register', asyncHandler(async (req, res) =>
  res.status(201).json(await authService.register(req.body))
));

router.post('/login', asyncHandler(async (req, res) =>
  res.json(await authService.login(req.body))
));

export = router;
