import express from 'express';
import { getUserBets } from '../controllers/http/betHttpController.js';
import { httpAuth } from '../middleware/auth.js';

const router = express.Router();

// Get user's bet history
router.get('/history', httpAuth, getUserBets);

export default router;
