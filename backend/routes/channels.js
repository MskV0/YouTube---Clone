import express from 'express';
import {
  createChannel,
  getChannelById,
  getUserChannels,
  updateChannel,
  deleteChannel,
  subscribeToChannel
} from '../controllers/channelController.js';
import { validateChannel } from '../middleware/validation.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/:id', getChannelById);

// Protected routes
router.post('/', authenticateToken, validateChannel, createChannel);
router.get('/user/my-channels', authenticateToken, getUserChannels);
router.put('/:id', authenticateToken, updateChannel);
router.delete('/:id', authenticateToken, deleteChannel);
router.post('/:id/subscribe', authenticateToken, subscribeToChannel);

export default router;



